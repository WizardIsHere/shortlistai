import { Car as CarIconLucide, CarFront, Truck, Bus, type LucideIcon } from "lucide-react";
import type { Car } from "@/lib/cars";

const BODY_TYPE_ICON: Record<Car["body_type"], LucideIcon> = {
  Hatchback: CarIconLucide,
  "EV Hatchback": CarIconLucide,
  Sedan: CarFront,
  "EV Sedan": CarFront,
  SUV: Truck,
  "EV SUV": Truck,
  "Coupe SUV": Truck,
  "EV Coupe SUV": Truck,
  MUV: Bus,
};

// Light tiles tinted by fuel type, readable on white cards.
const FUEL_TYPE_BG: Record<Car["fuel_type"], string> = {
  Petrol: "bg-slate-100 text-slate-800",
  Diesel: "bg-amber-100 text-amber-900",
  EV: "bg-emerald-100 text-emerald-900",
  Hybrid: "bg-teal-100 text-teal-900",
  CNG: "bg-sky-100 text-sky-900",
};

export function CarIcon({ car }: { car: Car }) {
  const Icon = BODY_TYPE_ICON[car.body_type];
  const bg = FUEL_TYPE_BG[car.fuel_type];

  return (
    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${bg}`} title={`${car.body_type} · ${car.fuel_type}`}>
      <Icon size={24} />
    </div>
  );
}
