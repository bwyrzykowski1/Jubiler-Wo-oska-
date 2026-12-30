import React, { useMemo, useState } from 'react';
import {
  Bike,
  Car,
  Compass,
  ExternalLink,
  Footprints,
  LocateFixed,
  MapPin,
  TrainFront,
} from 'lucide-react';
import type { WorkshopInfo } from '../data/workshop';

type TravelMode = 'driving' | 'transit' | 'walking' | 'bicycling';

interface DirectionsViewProps {
  workshopInfo: WorkshopInfo;
}

const TRAVEL_MODES: { id: TravelMode; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'driving', label: 'Samochód', icon: Car },
  { id: 'transit', label: 'Komunikacja', icon: TrainFront },
  { id: 'walking', label: 'Pieszo', icon: Footprints },
  { id: 'bicycling', label: 'Rower', icon: Bike },
];

export const DirectionsView: React.FC<DirectionsViewProps> = ({ workshopInfo }) => {
  const [origin, setOrigin] = useState('');
  const [travelMode, setTravelMode] = useState<TravelMode>('transit');
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);

  const googleMapsDirectionsUrl = useMemo(() => {
    const params = new URLSearchParams({
      api: '1',
      destination: workshopInfo.mapsDestinationQuery,
      travelmode: travelMode,
    });
    if (origin.trim()) {
      params.set('origin', origin.trim());
    }
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }, [origin, travelMode, workshopInfo.mapsDestinationQuery]);

  const mapEmbedUrl = useMemo(() => {
    const query = encodeURIComponent(workshopInfo.mapsDestinationQuery);
    return `https://maps.google.com/maps?q=${query}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  }, [workshopInfo.mapsDestinationQuery]);

  const handleUseCurrentLocation = () => {
    if (!('geolocation' in navigator)) {
      setGeoStatus('Twoja przeglądarka nie obsługuje geolokalizacji. Wpisz adres początkowy ręcznie.');
      return;
    }

    setLocating(true);
    setGeoStatus(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = `${position.coords.latitude.toFixed(6)},${position.coords.longitude.toFixed(6)}`;
        setOrigin(coords);
        setGeoStatus('Pobrano bieżące współrzędne GPS jako punkt startowy.');
        setLocating(false);
      },
      () => {
        setGeoStatus('Nie udało się pobrać lokalizacji. Wpisz ulicę lub dzielnicę startową ręcznie.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-14 md:py-18">
      <div className="border-b border-white/10 pb-9 text-center">
        <p className="text-xs font-medium tracking-[0.16em] text-[#C8A97E] uppercase">
          Lokalizacja i wyznaczanie trasy
        </p>
        <h1 className="mt-3 text-[clamp(1.05rem,5.15vw,3rem)] font-medium tracking-[-0.015em] text-[#FAF9F6] leading-[1.12] whitespace-nowrap [text-wrap:nowrap]">
          Dojazd do pracowni w Google Maps
        </h1>
        <p className="mt-3.5 mx-auto max-w-2xl text-sm md:text-base text-[#C7C1B5] leading-relaxed text-justify hyphens-auto">
          Wyznacz trasę z dowolnego miejsca — punktem docelowym jest zawsze nasza pracownia{' '}
          <strong className="font-medium text-[#FAF9F6]">{workshopInfo.brandName}</strong> przy{' '}
          {workshopInfo.streetAddress}.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="border border-white/10 bg-[#18181B] p-6 md:p-7">
            <div className="flex flex-col items-center text-center gap-3 border-b border-white/10 pb-5 sm:flex-row sm:items-start sm:text-left">
              <MapPin className="mt-0.5 h-5 w-5 text-[#C8A97E] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#C8A97E]">
                  Stały punkt docelowy
                </p>
                <p className="mt-1 text-base font-medium text-[#FAF9F6]">
                  {workshopInfo.brandName}
                </p>
                <p className="text-sm text-[#C7C1B5]">{workshopInfo.streetAddress}</p>
                <p className="text-sm text-[#C7C1B5]">{workshopInfo.postalCity}</p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="route-origin"
                  className="block text-xs font-medium text-[#FAF9F6] mb-1.5"
                >
                  Punkt startowy (opcjonalnie)
                </label>
                <input
                  id="route-origin"
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="np. Dworzec Centralny, Warszawa lub kod pocztowy"
                  className="h-11 w-full border border-white/14 bg-[#111113] px-3 text-sm text-[#FAF9F6] placeholder:text-[#78736A] focus:border-[#C8A97E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  disabled={locating}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#C8A97E] hover:underline cursor-pointer"
                >
                  <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                  {locating ? 'Pobieranie lokalizacji...' : 'Użyj mojej bieżącej lokalizacji'}
                </button>
                {geoStatus && (
                  <p className="mt-2 text-xs text-[#C7C1B5]">{geoStatus}</p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-[#FAF9F6] mb-2">Środek transportu</p>
                <div className="grid grid-cols-2 gap-2">
                  {TRAVEL_MODES.map((mode) => {
                    const Icon = mode.icon;
                    const active = travelMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() => setTravelMode(mode.id)}
                        className={`flex h-11 items-center justify-center gap-2 border px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'border-[#C8A97E] bg-[#C8A97E] text-[#111113] font-semibold'
                            : 'border-white/14 bg-[#111113] text-[#D4CFC5] hover:border-[#C8A97E] hover:text-[#FAF9F6]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{mode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <a
                  href={googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 w-full items-center justify-center gap-2 bg-[#C8A97E] px-4 text-xs font-semibold text-[#111113] transition-colors duration-200 hover:bg-[#D8BC95]"
                >
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Wyznacz trasę w Google Maps
                </a>
                <a
                  href={workshopInfo.mapsShortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 w-full items-center justify-center gap-2 border border-white/16 bg-[#111113] px-4 text-xs font-medium text-[#FAF9F6] transition-colors hover:border-[#C8A97E] hover:text-[#C8A97E]"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Otwórz wizytówkę pracowni w Google Maps
                </a>
              </div>
            </div>
          </div>

          <div className="border border-white/10 bg-[#18181B] p-6 text-xs text-[#C7C1B5] leading-relaxed space-y-2 text-center sm:text-left">
            <p className="font-medium text-[#FAF9F6]">Wskazówki dojazdu na miejscu</p>
            <p className="text-justify hyphens-auto">{workshopInfo.landmark}</p>
            {workshopInfo.directionsTransitNote && (
              <p className="text-justify hyphens-auto">{workshopInfo.directionsTransitNote}</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="border border-[#C8A97E]/30 bg-[#18181B] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
            <div className="h-[400px] md:h-[520px] w-full overflow-hidden bg-[#111113]">
              <iframe
                title={`Mapa dojazdu do pracowni ${workshopInfo.brandName}`}
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
            </div>
          </div>
          <p className="mt-2.5 text-xs text-[#A39D92] text-justify hyphens-auto">
            Kliknięcie przycisku „Wyznacz trasę w Google Maps” otwiera nawigację z adresem
            docelowym {workshopInfo.streetAddress}.
          </p>
        </div>
      </div>
    </div>
  );
};
