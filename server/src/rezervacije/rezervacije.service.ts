import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  addMinutes,
  format,
  parse,
  isBefore,
  isPast,
  isEqual,
  startOfDay,
  endOfDay,
} from 'date-fns';
import { InjectRepository } from '@nestjs/typeorm';
import { Profiles } from 'src/auth/entities/profile.entity';
import { Between, DataSource, Repository } from 'typeorm';
import { Rezervacije } from './entities/rezervacije.entity';
import { Usluge } from 'src/usluge/entities/usluge.entity';
import { RadnoVreme } from 'src/radno-vreme/entities/radno-vreme.entity';
import { formatirajVreme } from 'src/common/utils/time-util';
import { CreateRezervacijaDto } from './dto/create-rezervacija.dto';
@Injectable()
export class RezervacijaService {
  constructor(
    private readonly dataSource: DataSource,

    @InjectRepository(Profiles)
    private readonly profileRepo: Repository<Profiles>,
    @InjectRepository(Rezervacije)
    private readonly rezervacijaRepo: Repository<Rezervacije>,
    @InjectRepository(Usluge)
    private readonly uslugaRepo: Repository<Usluge>,
    @InjectRepository(RadnoVreme)
    private readonly radnoVremeRepo: Repository<RadnoVreme>,
  ) {}

  private async pronadjiSlobodnogRadnika(usluga: any, pocetak: Date) {
    const kraj = addMinutes(pocetak, usluga.trajanje_usluge);
    const danUNedelji = pocetak.getDay();

    const vremeOdStr = format(pocetak, 'HH:mm:ss');
    const vremeDoStr = format(kraj, 'HH:mm:ss');
    const datumVremeOd = format(pocetak, 'yyyy-MM-dd HH:mm:ss');
    const datumVremeDo = format(kraj, 'yyyy-MM-dd HH:mm:ss');

    const kandidati = await this.profileRepo
      .createQueryBuilder('p')
      .innerJoin('p.radnoVreme', 'rv')
      .innerJoin('usluga_zaposleni', 'uz', 'uz.radnica_id = p.id')
      .where('uz.usluga_id = :uslugaId', { uslugaId: usluga.id })
      .andWhere('rv.dan_u_nedelji = :dan', { dan: danUNedelji })
      .andWhere('rv.radi = true')
      .andWhere('rv.vreme_od <= :vremeOdStr', { vremeOdStr })
      .andWhere('rv.vreme_do >= :vremeDoStr', { vremeDoStr })
      .select(['p.id'])
      .getMany();

    if (!kandidati || kandidati.length === 0) return null;

    for (const radnik of kandidati) {
      const preklapanje = await this.rezervacijaRepo
        .createQueryBuilder('r')
        .where('r.zaposleni_id = :radnikId', { radnikId: radnik.id })
        .andWhere('r.status = :status', { status: 'potvrdjena' })
        .andWhere('r.vreme_od < :datumVremeDo', { datumVremeDo })
        .andWhere('r.vreme_do > :datumVremeOd', { datumVremeOd })
        .getOne();

      if (!preklapanje) {
        return radnik.id;
      }
    }

    return null;
  }

  async generisiSlobodneTermine(uslugaId: number, datum: string) {
    const usluga = await this.uslugaRepo.findOne({ where: { id: uslugaId } });
    if (!usluga) throw new NotFoundException('Usluga nije pronadjena');

    const danUNedelji = new Date(datum).getDay();

    const radnaVremena = await this.radnoVremeRepo.find({
      where: {
        dan_u_nedelji: danUNedelji,
        radi: true,
      },
    });

    if (!radnaVremena || radnaVremena.length === 0) {
      throw new BadRequestException(
        'Salon ne radi ili nema slobodnih radnica tog dana.',
      );
    }

    const startSalona = radnaVremena.reduce(
      (min, p) => (p.vreme_od < min ? p.vreme_od : min),
      radnaVremena[0].vreme_od,
    );
    const endSalona = radnaVremena.reduce(
      (max, p) => (p.vreme_do > max ? p.vreme_do : max),
      radnaVremena[0].vreme_do,
    );

    let trenutniSlot = parse(
      `${datum} ${startSalona}`,
      'yyyy-MM-dd HH:mm:ss',
      new Date(),
    );
    const krajnjiTermin = parse(
      `${datum} ${endSalona}`,
      'yyyy-MM-dd HH:mm:ss',
      new Date(),
    );

    const slobodniSlotovi: { vreme: string; dostupno: boolean }[] = [];

    while (
      isBefore(
        addMinutes(trenutniSlot, usluga.trajanje_usluge),
        krajnjiTermin,
      ) ||
      isEqual(addMinutes(trenutniSlot, usluga.trajanje_usluge), krajnjiTermin)
    ) {
      const slobodanRadnikId = await this.pronadjiSlobodnogRadnika(
        usluga,
        trenutniSlot,
      );

      if (slobodanRadnikId) {
        slobodniSlotovi.push({
          vreme: format(trenutniSlot, 'HH:mm'),
          dostupno: true,
        });
      }

      trenutniSlot = addMinutes(trenutniSlot, 15);
    }

    return slobodniSlotovi;
  }

  async zakazi(dto: CreateRezervacijaDto, klijentId: string) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const pocetak = parse(
        `${dto.datum} ${dto.vreme}`,
        'yyyy-MM-dd HH:mm',
        new Date(),
      );

      const usluga = await queryRunner.manager.findOne(Usluge, {
        where: { id: dto.usluga_id },
      });

      if (!usluga) throw new NotFoundException('Usluga nije pronađena');

      const kraj = addMinutes(pocetak, usluga.trajanje_usluge);
      const formatPocetak = format(pocetak, 'yyyy-MM-dd HH:mm:ss');
      const formatKraj = format(kraj, 'yyyy-MM-dd HH:mm:ss');

      const klijentZauzet = await queryRunner.manager
        .createQueryBuilder(Rezervacije, 'r')
        .where('r.klijent_id = :klijentId', { klijentId })
        .andWhere('r.status = :status', { status: 'potvrdjena' })
        .andWhere('r.vreme_od < :formatKraj', { formatKraj })
        .andWhere('r.vreme_do > :formatPocetak', { formatPocetak })
        .getOne();

      if (klijentZauzet) {
        throw new BadRequestException(
          'Već imate zakazan termin u ovom periodu.',
        );
      }

      const radnikId = await this.pronadjiSlobodnogRadnika(usluga, pocetak);
      if (!radnikId) {
        throw new BadRequestException('Termin više nije dostupan.');
      }

      const novaRezervacija = queryRunner.manager.create(Rezervacije, {
        klijent_id: klijentId,
        zaposleni_id: radnikId,
        usluga_id: usluga.id,
        vreme_od: formatPocetak,
        vreme_do: formatKraj,
        status: 'potvrdjena',
      });

      const sacuvanaRezervacija =
        await queryRunner.manager.save(novaRezervacija);

      await queryRunner.commitTransaction();

      return this.rezervacijaRepo.findOne({
        where: { id: sacuvanaRezervacija.id },
        relations: ['usluga', 'radnik'],
      });
    } catch (err) {
      await queryRunner.rollbackTransaction();
      if (
        err instanceof BadRequestException ||
        err instanceof NotFoundException
      )
        throw err;
      throw new InternalServerErrorException(
        'Greška prilikom zakazivanja: ' + err.message,
      );
    } finally {
      await queryRunner.release();
    }
  }

  async getRezervacijeKlijenta(klijentId: string) {
    const rezervacije = await this.rezervacijaRepo.find({
      where: { klijent_id: klijentId },
      relations: ['usluga', 'radnik'],
      order: {
        vreme_od: 'DESC',
      },
    });

    const SAD = new Date();

    return rezervacije.map((rez) => {
      const pocetak = new Date(rez.vreme_od);
      const kraj = new Date(rez.vreme_do);

      const preostaloSati =
        (pocetak.getTime() - SAD.getTime()) / (1000 * 60 * 60);
      const mozeSeOtkazati = preostaloSati > 24 && rez.status !== 'otkazana';

      return {
        ...rez,
        datum: pocetak.toLocaleDateString('sr-RS', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        }),

        satnica: `${formatirajVreme(pocetak)} - ${formatirajVreme(kraj)}`,

        tip_radnice: rez.radnik?.type || 'nepoznato',

        ime_radnice: rez.radnik
          ? `${rez.radnik.ime} ${rez.radnik.prezime}`
          : 'Nepoznata radnica',

        moze_se_otkazati: mozeSeOtkazati,
      };
    });
  }

  async otkaziRezervaciju(rezervacijaId: number, klijentId: string) {
    const rezervacija = await this.rezervacijaRepo.findOne({
      where: { id: rezervacijaId },
    });

    if (!rezervacija) {
      throw new NotFoundException('Rezervacija nije pronađena.');
    }

    if (rezervacija.klijent_id !== klijentId) {
      throw new ForbiddenException(
        'Nemate ovlašćenje da otkažete tuđu rezervaciju.',
      );
    }

    if (isPast(new Date(rezervacija.vreme_od))) {
      throw new BadRequestException(
        'Ne možete otkazati termin koji je već prošao.',
      );
    }

    rezervacija.status = 'otkazana';
    await this.rezervacijaRepo.save(rezervacija);

    return { success: true, message: 'Rezervacija je uspešno otkazana.' };
  }

  async getDnevniRasporedRadnika(radnikId: string, datum: string) {
    const izabraniDatum = new Date(datum);
    const pocetakDana = startOfDay(izabraniDatum);
    const krajDana = endOfDay(izabraniDatum);

    const rezervacije = await this.rezervacijaRepo.find({
      where: {
        zaposleni_id: radnikId,
        status: 'potvrdjena',
        vreme_od: Between(pocetakDana, krajDana),
      },
      relations: ['usluga', 'klijent'],
      order: {
        vreme_od: 'ASC',
      },
    });

    return rezervacije.map((rezervacija) => ({
      ...rezervacija,
      pocetak_formatirano: formatirajVreme(new Date(rezervacija.vreme_od)),

      ime_klijenta: rezervacija.klijent
        ? `${rezervacija.klijent.ime} ${rezervacija.klijent.prezime}`
        : 'Nepoznat klijent',
    }));
  }
}
