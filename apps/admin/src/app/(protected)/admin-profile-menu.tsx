"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { signOutAction } from "@/app/auth-actions";
import { getStorefrontUrl } from "@/lib/catalog-types";
import styles from "./admin-shell.module.css";

interface AdminProfileMenuProps {
  fullName: string;
  email: string;
  jobTitle: string;
  avatarUrl: string | null;
}

export function AdminProfileMenu({
  fullName,
  email,
  jobTitle,
  avatarUrl,
}: AdminProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const displayName = fullName.trim() || email.split("@")[0] || "Administrator";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase() || "A";

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className={styles.profileMenu} ref={containerRef}>
      <button
        type="button"
        className={`${styles.profileTrigger} ${open ? styles.profileTriggerOpen : ""}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Account menu for ${displayName}`}
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={displayName}
            className={styles.profileAvatar}
          />
        ) : (
          <span className={styles.profileInitials} aria-hidden="true">
            {initials}
          </span>
        )}
        <span className={styles.profileTriggerText}>
          <span className={styles.profileTriggerName}>{displayName}</span>
          <span className={styles.profileTriggerEmail}>{email}</span>
        </span>
        <svg
          className={`${styles.profileChevron} ${open ? styles.profileChevronOpen : ""}`}
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </button>

      {open ? (
        <div
          className={styles.profileDropdown}
          role="menu"
          aria-label="Account options"
        >
          <div className={styles.dropdownIdentity}>
            <p className={styles.dropdownName}>{displayName}</p>
            <p className={styles.dropdownEmail}>{email}</p>
            {jobTitle.trim() ? (
              <p className={styles.dropdownRole}>{jobTitle.trim()}</p>
            ) : null}
          </div>

          <div className={styles.dropdownSection}>
            <Link
              href="/profile"
              role="menuitem"
              className={styles.dropdownItem}
              onClick={() => setOpen(false)}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M5 20a7 7 0 0 1 14 0" />
              </svg>
              <span>Profile &amp; account</span>
            </Link>
            <Link
              href="/team"
              role="menuitem"
              className={styles.dropdownItem}
              onClick={() => setOpen(false)}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="9" cy="8" r="3.5" />
                <path d="M3 20a6 6 0 0 1 12 0" />
                <circle cx="17" cy="9" r="2.5" />
                <path d="M16.5 15a5 5 0 0 1 4.5 5" />
              </svg>
              <span>Team &amp; admins</span>
            </Link>
            <a
              href={getStorefrontUrl()}
              target="_blank"
              rel="noreferrer"
              role="menuitem"
              className={styles.dropdownItem}
              onClick={() => setOpen(false)}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M14 5h5v5" />
                <path d="M10 14L19 5" />
                <path d="M19 14v5H5V5h5" />
              </svg>
              <span>View storefront</span>
            </a>
          </div>

          <div className={styles.dropdownDivider} />

          <form action={signOutAction} className={styles.dropdownForm}>
            <button
              type="submit"
              role="menuitem"
              className={`${styles.dropdownItem} ${styles.dropdownSignOut}`}
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
                <path d="M10 17l-5-5 5-5" />
                <path d="M5 12h11" />
              </svg>
              <span>Sign out</span>
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
