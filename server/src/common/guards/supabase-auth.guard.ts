import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SupabaseService } from 'src/supabase/supabase.service';
import { Profiles } from 'src/auth/entities/profile.entity';

import { Request } from 'express';

export interface UserProfile {
  id: string;
  email: string;
  type: 'vlasnica' | 'klijent' | 'sminkerka' | 'manikirka';
  ime?: string;
  prezime?: string;
}

export interface AuthenticatedRequest extends Request {
  user: UserProfile;
}

@Injectable()
export class SupabaseGuard implements CanActivate {
  constructor(
    private readonly supabase: SupabaseService,
    @InjectRepository(Profiles)
    private readonly profileRepo: Repository<Profiles>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    const authHeader = request.headers.authorization;
    if (!authHeader) {
      throw new UnauthorizedException('Nedostaje token');
    }

    const [type, token] = authHeader.split(' ');
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Format tokena nije validan (Bearer)');
    }

    const { data: authData, error: authError } =
      await this.supabase.adminClient.auth.getUser(token);

    if (authError || !authData?.user) {
      throw new UnauthorizedException('Token je istekao ili je nevazeci');
    }

    const profile = await this.profileRepo.findOne({
      where: { id: authData.user.id },
    });

    if (!profile) {
      throw new UnauthorizedException(
        'Profil korisnika nije pronadjen u sistemu',
      );
    }

    request.user = {
      id: profile.id,
      email: authData.user.email,
      type: profile.type,
      ime: profile.ime,
      prezime: profile.prezime,
    };

    return true;
  }
}
