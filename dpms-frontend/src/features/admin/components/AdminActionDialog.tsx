"use client";

import { useState } from "react";
import { saveAdminChange } from "@/services/admin.service";

export type AdminAction = { title: string; key: string; prompt: string };

export function AdminActionDialog({ action, onClose }: { action: AdminAction; onClose: () => void }) {
  const [message, setMessage] = useState("");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <section role="dialog" aria-modal="true" aria-labelledby="admin-action-title"
        className="w-full max-w-md rounded-admin-md border border-admin-light-outline-variant bg-admin-light-surface-container-lowest p-6">
        <h2 id="admin-action-title" className="font-admin-title text-admin-title-lg text-admin-light-primary">{action.title}</h2>
        <form className="mt-4 flex flex-col gap-3 font-admin-body text-admin-body-sm" onSubmit={(event) => {
          event.preventDefault();
          const details = String(new FormData(event.currentTarget).get("details") ?? "").trim();
          if (!details) { setMessage("Enter details before continuing."); return; }
          setMessage(saveAdminChange(action.key, { action: action.title, details })
            ? "Recorded in the demo session. No message was sent." : "Your role cannot perform this action.");
        }}>
          <label className="flex flex-col gap-1">
            {action.prompt}
            <textarea name="details" required rows={4} className="rounded-admin border border-admin-light-outline-variant px-3 py-2" />
          </label>
          {message && <p role="status">{message}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-admin border border-admin-light-outline-variant px-3 py-2">Close</button>
            <button type="submit" className="rounded-admin bg-admin-light-secondary px-3 py-2 text-admin-light-on-secondary">Record Demo Action</button>
          </div>
        </form>
      </section>
    </div>
  );
}
