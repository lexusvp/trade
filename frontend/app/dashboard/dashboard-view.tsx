"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  CircleHelp,
  FileText,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import type { DashboardSample } from "@/lib/dashboard-sample";
import styles from "./dashboard.module.css";

const storagePrefix = "trade-analysis:reviewed:";
const tabReviews = new Map<string, boolean>();
const reviewEvent = "trade-analysis-review";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(reviewEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(reviewEvent, listener);
  };
}

function readReviewed(edition: string) {
  if (tabReviews.has(edition)) return tabReviews.get(edition) ? "1" : "0";
  try {
    return localStorage.getItem(storagePrefix + edition) === "1" ? "1" : "0";
  } catch {
    return "0";
  }
}

function setReviewed(edition: string, reviewed: boolean) {
  try {
    if (reviewed) localStorage.setItem(storagePrefix + edition, "1");
    else localStorage.removeItem(storagePrefix + edition);
    tabReviews.delete(edition);
  } catch {
    tabReviews.set(edition, reviewed);
  }
  window.dispatchEvent(new Event(reviewEvent));
}

function useReviewed(edition: string) {
  const snapshot = useSyncExternalStore(
    subscribe,
    () => readReviewed(edition),
    () => null,
  );
  return snapshot === "1";
}

function formatSampleDate(date: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
}

export function DashboardView({ sample }: { sample: DashboardSample }) {
  const reviewed = useReviewed(sample.edition);
  const [announcement, setAnnouncement] = useState("");

  return (
    <>
      <div className={styles.topBar}>
        <Link className={styles.backLink} href="/">
          <ArrowLeft size={15} aria-hidden="true" /> Back to overview
        </Link>
        <span className={styles.snapshotDate}>
          <CalendarDays size={14} aria-hidden="true" /> Snapshot{" "}
          <time dateTime={sample.date}>{formatSampleDate(sample.date)}</time>
        </span>
      </div>

      <header className={styles.header}>
        <div className={styles.eyebrow}>
          <span className={styles.rule} /> Portfolio review
        </div>
        <h1 className={styles.title}>{sample.title}</h1>
        <p className={styles.lede}>{sample.summary}</p>
        <ul className={styles.badges} aria-label="Snapshot status">
          <li className={`${styles.badge} ${styles.badgeSample}`}>
            <FileText size={13} aria-hidden="true" /> Illustrative sample
          </li>
          <li className={`${styles.badge} ${styles.badgeReported}`}>
            <UserRound size={13} aria-hidden="true" /> {sample.sourceStatus}
          </li>
          <li className={`${styles.badge} ${styles.badgeUnknown}`}>
            <CircleHelp size={13} aria-hidden="true" /> Market value {sample.marketValue.toLowerCase()}
          </li>
        </ul>
      </header>

      <section aria-labelledby="snapshot-metrics-title">
        <h2 id="snapshot-metrics-title" className={styles.srOnly}>
          Snapshot summary
        </h2>
        <ul className={styles.metrics}>
          <li className={styles.metricCard}>
            <span className={styles.metricLabel}>Reported holding</span>
            <strong className={styles.metricValue}>{sample.reportedHolding}</strong>
            <span className={styles.metricDetail}>User-reported, not broker-verified.</span>
          </li>
          <li className={styles.metricCard}>
            <span className={styles.metricLabel}>Market value</span>
            <strong className={styles.metricValue}>{sample.marketValue}</strong>
            <span className={styles.metricDetail}>No dated market price is attached to this snapshot.</span>
          </li>
          <li className={styles.metricCard}>
            <span className={styles.metricLabel}>Personal review state</span>
            <strong className={styles.metricValue}>{reviewed ? "Reviewed" : "Not reviewed"}</strong>
            <span className={styles.metricDetail}>Stored only in this browser for this dated edition.</span>
          </li>
        </ul>
      </section>

      <div className={styles.layout}>
        <section className={styles.panel} aria-labelledby="verify-title">
          <div className={styles.eyebrow}>
            <span className={styles.rule} /> Before using this snapshot
          </div>
          <h2 id="verify-title" className={styles.panelTitle}>
            What needs checking
          </h2>
          <p className={styles.panelIntro}>{sample.nextStep}</p>
          <ol className={styles.stepList}>
            {sample.checklist.map((step, index) => (
              <li key={step.title} className={styles.stepItem}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {index + 1}
                </span>
                <div>
                  <p className={styles.stepTitle}>{step.title}</p>
                  <p className={styles.stepDetail}>{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.panel} aria-labelledby="provenance-title">
          <div className={styles.eyebrow}>
            <span className={styles.rule} /> Provenance
          </div>
          <h2 id="provenance-title" className={styles.panelTitle}>
            Source and gaps
          </h2>
          <dl className={styles.provenanceList}>
            {sample.facts.map(([label, value]) => (
              <div key={label} className={styles.fact}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div className={styles.fact}>
              <dt>Snapshot date</dt>
              <dd>
                <time dateTime={sample.date}>{formatSampleDate(sample.date)}</time>
              </dd>
            </div>
          </dl>
          <a
            className={styles.sourceLink}
            href={sample.source.href}
            target="_blank"
            rel="noreferrer"
          >
            {sample.source.name} <ArrowUpRight size={15} aria-hidden="true" />
            <span className={styles.srOnly}> (opens in a new tab)</span>
          </a>
        </section>
      </div>

      <section className={styles.reviewPanel} aria-labelledby="review-action-title">
        <div>
          <div className={styles.eyebrow}>
            <span className={styles.rule} /> Personal review marker
          </div>
          <h2 id="review-action-title" className={styles.reviewTitle}>
            Keep track of this snapshot
          </h2>
          <p className={styles.reviewNote}>
            This marker is personal to this browser and this dated edition. It is not a team
            decision, a persisted approval, or a live portfolio update.
          </p>
        </div>
        <div className={styles.reviewAction}>
          <button
            type="button"
            className={styles.reviewButton}
            aria-pressed={reviewed}
            onClick={() => {
              const next = !reviewed;
              setReviewed(sample.edition, next);
              setAnnouncement(
                next
                  ? "Snapshot marked as reviewed in this browser."
                  : "Snapshot review marker cleared in this browser.",
              );
            }}
          >
            <Check size={16} aria-hidden="true" /> {reviewed ? "Reviewed" : "Mark as reviewed"}
          </button>
          <p className={styles.srOnly} role="status" aria-live="polite">
            {announcement}
          </p>
        </div>
      </section>

      <p className={styles.boundary} role="note">
        <ShieldCheck size={17} aria-hidden="true" />
        <span>
          <strong>Sample boundary.</strong> This is an illustrative holding, not a live brokerage
          account or team decision. A recorded approval never places an order.
        </span>
      </p>
    </>
  );
}
