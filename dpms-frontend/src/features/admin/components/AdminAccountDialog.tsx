"use client";

import { useState } from "react";
import { updateStaffPassword } from "@/services/admin.service";

export function AdminAccountDialog({ onClose }: { onClose: () => void }) {
  const [message, setMessage] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="account-dialog-title"
        className="w-full max-w-md rounded-admin-md border border-admin-light-outline-variant bg-admin-light-surface-container-lowest p-6">
        <h2 id="account-dialog-title" className="font-admin-title text-admin-title-lg text-admin-light-primary">Update Password</h2>
        <form className="mt-4 flex flex-col gap-3 font-admin-body text-admin-body-sm" onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const next = String(data.get("next") ?? "");
          if (next !== data.get("confirm")) { setMessage("New passwords must match."); return; }
          if (!updateStaffPassword(String(data.get("current") ?? ""), next)) {
            setMessage("The current password is incorrect or the new password is too short."); return;
          }
          setMessage("Password updated for this demo session.");
          event.currentTarget.reset();
        }}>
          {["current", "next", "confirm"].map((field, index) => (
            <label key={field} className="flex flex-col gap-1">
              {["Current password", "New password", "Confirm new password"][index]}
              <input name={field} type="password" required minLength={index ? 12 : undefined}
                autoComplete={index ? "new-password" : "current-password"}
                className="rounded-admin border border-admin-light-outline-variant px-3 py-2" />
            </label>
          ))}
          {message && <p role="status">{message}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-admin border border-admin-light-outline-variant px-3 py-2">Close</button>
            <button type="submit" className="rounded-admin bg-admin-light-secondary px-3 py-2 text-admin-light-on-secondary">Update Password</button>
          </div>
        </form>
      </section>
    </div>
  );
}
