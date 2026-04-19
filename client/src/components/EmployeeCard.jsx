import React from "react";
import Button from "./Button";

const EmployeeCard = ({ employee, onViewServices, onViewSchedule }) => {
  const imePrezime = `${employee.ime} ${employee.prezime}`;
  const radniStaz = employee.zaposleni?.radni_staz || 0;

  const isManikirka = employee.type === "manikirka";
  const detalji = isManikirka
    ? employee.zaposleni?.manikirke
    : employee.zaposleni?.sminkerke;

  const profesijaLabel = isManikirka ? "Manikir" : "Šminka";
  const specificniPodatak = isManikirka
    ? detalji?.tip_tretmana
    : detalji?.tip_tehnike;

  return (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-pink-50 flex flex-col items-center text-center hover:shadow-2xl transition-all group h-full">
      <div className="w-24 h-24 bg-gradient-to-tr from-pink-800 to-rose-400 rounded-full flex items-center justify-center text-white text-3xl font-serif mb-6 shadow-lg group-hover:scale-110 transition-transform">
        {employee.ime[0]}
        {employee.prezime[0]}
      </div>

      <h3 className="text-xl font-bold text-gray-800 mb-1">{imePrezime}</h3>

      <span className="px-4 py-1 bg-pink-50 text-pink-700 text-xs font-black uppercase rounded-full mb-4 tracking-widest">
        {employee.type}
      </span>

      <div className="space-y-2 mb-6 w-full text-sm text-gray-500 border-t border-pink-50 pt-4">
        <p>
          <strong className="text-gray-600">Email:</strong> {employee.email}
        </p>
        <p>
          <strong className="text-gray-600">Staž:</strong> {radniStaz} god.
        </p>
        <p>
          <strong className="text-gray-600">Profesija:</strong> {profesijaLabel}
        </p>

        <div className="mt-4 p-3 bg-gray-50 rounded-2xl italic text-xs">
          <p className="mb-1 font-bold text-gray-600">
            {isManikirka ? "Tretmani: " : "Tehnike: "}
          </p>
          <p className="text-gray-700">
            {specificniPodatak || "Nije navedeno"}
          </p>
          {isManikirka && detalji?.broj_sertifikata && (
            <p className="mt-2 text-[10px] text-gray-400 not-italic">
              Sertifikat: {detalji.broj_sertifikata}
            </p>
          )}
        </div>
      </div>

      <div className="mt-auto w-full space-y-3">
        <Button
          variant="outline"
          fullWidth
          onClick={onViewServices}
          className="!rounded-2xl border-pink-200 text-pink-800 hover:bg-pink-50"
        >
          USLUGE
        </Button>

        <Button
          variant="outline"
          fullWidth
          onClick={onViewSchedule}
          className="!rounded-2xl border-pink-200 text-pink-800 hover:bg-pink-50"
        >
          RASPORED
        </Button>
      </div>
    </div>
  );
};

export default EmployeeCard;
