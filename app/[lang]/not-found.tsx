"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import Arrow from "@/components/Arrow";
import { notFoundCopy } from "@/lib/notFoundCopy";

// a client component because not-found gets no params: the language comes from the address
export default function NotFound() {
  const lang = useParams().lang === "ar" ? "ar" : "en";
  const t = notFoundCopy[lang];
  return (
    <main className="coming-soon">
      <p className="not-found-code">404</p>
      <h1>{t.title}</h1>
      <p>{t.body}</p>
      <p>
        <Link className="btn-outline" href={`/${lang}`}>
          {t.back}
          <Arrow />
        </Link>
      </p>
    </main>
  );
}
