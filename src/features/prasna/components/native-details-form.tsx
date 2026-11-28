"use client";

import * as React from "react";
import { User, Calendar, Clock, MapPin, ChevronDown } from "lucide-react";
import type { NativeDetails } from "@/features/prasna/lib/predict-client";

const SERIF = "Georgia, 'Times New Roman', serif";

interface NativeDetailsFormProps {
  value: NativeDetails;
  onChange: (value: NativeDetails) => void;
  disabled?: boolean;
}

const FIELD_CLASS =
  "w-full rounded-lg border border-[#C8321D]/30 bg-[#FFFEFA] px-4 py-3 text-sm text-[#30231E] placeholder:text-[#A89080] outline-none transition-all focus:border-[#C8321D] focus:ring-2 focus:ring-[#C8321D]/15 disabled:opacity-50 disabled:cursor-not-allowed";

const LABEL_CLASS =
  "flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A3A2A] mb-1.5";

const ICON_CLASS = "size-3.5 shrink-0 text-[#C8321D]";

export function NativeDetailsForm({ value, onChange, disabled }: NativeDetailsFormProps) {
  const set = <K extends keyof NativeDetails>(key: K, val: NativeDetails[K]) =>
    onChange({ ...value, [key]: val });

  return (
    <div
      className="rounded-2xl border border-[#E8C8BE] bg-gradient-to-br from-[#FFFEFA] to-[#FFF3EE] p-5 sm:p-6 shadow-[0_8px_28px_-16px_rgba(200,50,29,0.22)]"
      style={{ fontFamily: SERIF }}
    >
      {/* Header */}
      <div className="mb-5 flex items-center gap-2">
        <span className="text-lg text-[#C8321D]" aria-hidden="true">
          ॐ
        </span>
        <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#C8321D]">
          Native Details
        </h2>
        <span className="ml-auto text-[11px] text-[#A89080] italic">
          All fields required
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Full Name */}
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="prasna-name" className={LABEL_CLASS}>
            <User className={ICON_CLASS} aria-hidden="true" />
            Full Name
          </label>
          <input
            id="prasna-name"
            type="text"
            autoComplete="name"
            placeholder="e.g. Arjuna Krishnamurthy"
            value={value.name}
            onChange={(e) => set("name", e.target.value)}
            disabled={disabled}
            className={FIELD_CLASS}
          />
        </div>

        {/* Gender */}
        <div>
          <label htmlFor="prasna-gender" className={LABEL_CLASS}>
            <ChevronDown className={ICON_CLASS} aria-hidden="true" />
            Gender
          </label>
          <div className="relative">
            <select
              id="prasna-gender"
              value={value.gender}
              onChange={(e) => set("gender", e.target.value as NativeDetails["gender"])}
              disabled={disabled}
              className={`${FIELD_CLASS} appearance-none pr-8`}
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[#C8321D]"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Date of Birth */}
        <div>
          <label htmlFor="prasna-dob" className={LABEL_CLASS}>
            <Calendar className={ICON_CLASS} aria-hidden="true" />
            Date of Birth
          </label>
          <input
            id="prasna-dob"
            type="date"
            value={value.dob}
            onChange={(e) => set("dob", e.target.value)}
            disabled={disabled}
            className={`${FIELD_CLASS} time-picker-input`}
            style={{ colorScheme: "light" }}
          />
        </div>

        {/* Time of Birth */}
        <div>
          <label htmlFor="prasna-tob" className={LABEL_CLASS}>
            <Clock className={ICON_CLASS} aria-hidden="true" />
            Time of Birth
          </label>
          <input
            id="prasna-tob"
            type="time"
            value={value.tob}
            onChange={(e) => set("tob", e.target.value)}
            disabled={disabled}
            className={`${FIELD_CLASS} time-picker-input`}
            style={{ colorScheme: "light" }}
          />
        </div>

        {/* Place of Birth */}
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="prasna-place" className={LABEL_CLASS}>
            <MapPin className={ICON_CLASS} aria-hidden="true" />
            Place of Birth
          </label>
          <input
            id="prasna-place"
            type="text"
            placeholder="e.g. Chennai, Tamil Nadu, India"
            value={value.place}
            onChange={(e) => set("place", e.target.value)}
            disabled={disabled}
            className={FIELD_CLASS}
          />
        </div>
      </div>

      {/* Vedha note */}
      <p className="mt-4 text-[11px] leading-relaxed text-[#8A6050] italic">
        ॥ As per the Vedha rule of Praśna Jyotiṣa — only two questions may be
        asked per consultation. Enter your questions below.
      </p>
    </div>
  );
}
