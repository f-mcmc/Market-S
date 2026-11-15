"use client";

import { FormEvent, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { requestCardToken, verifyCardToken, chargeCardToken, type CardTokenInfo } from "@/lib/payment";
import type { CardInput } from "./CardFields";

interface CardPaymentDialogProps {
  open: boolean;
  /** Токен уже запрошен (SMS отправлено) — диалог открывается сразу на шаге кода. */
  tokenInfo: CardTokenInfo | null;
  card: CardInput;
  orderNumber: string;
  payToken: string;
  total: string;
  onTokenInfo: (info: CardTokenInfo) => void;
  onPaid: (paymentId: number | string) => void;
  onClose: () => void;
}

export function CardPaymentDialog({ open, tokenInfo, card, orderNumber, payToken, total, onTokenInfo, onPaid, onClose }: CardPaymentDialogProps) {
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"pay" | "resend" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!tokenInfo || busy) return;
    if (code.length < 4) {
      setError("Введите код из SMS");
      return;
    }
    setBusy("pay");
    setError(null);
    try {
      await verifyCardToken(tokenInfo.card_token, code);
      const result = await chargeCardToken(tokenInfo.card_token, orderNumber, payToken);
      onPaid(result.payment_id);
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  }

  async function handleResend() {
    if (busy) return;
    setBusy("resend");
    setError(null);
    try {
      onTokenInfo(await requestCardToken(card));
      setCode("");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && !busy && onClose()}>
      <DialogContent className="sm:max-w-md" showCloseButton={!busy}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg font-bold text-neutral-900">
            <ShieldCheck size={20} className="text-blue-600" />
            Подтверждение оплаты
          </DialogTitle>
          <DialogDescription className="text-sm text-neutral-500">
            {tokenInfo?.phone_number
              ? `Мы отправили SMS-код на номер ${tokenInfo.phone_number}.`
              : "Мы отправили SMS-код на номер, привязанный к карте."}{" "}
            Карта {tokenInfo?.card_number ?? ""}, заказ #{orderNumber}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs font-medium text-neutral-600">
            Код из SMS
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={8}
              value={code}
              disabled={busy !== null}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 8))}
              className="mt-1 w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-center text-lg tracking-[0.4em] text-neutral-900 outline-none focus:border-blue-500"
            />
          </label>

          {tokenInfo?.debug_otp && (
            <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-700">
              Тестовый режим: код {tokenInfo.debug_otp}
            </p>
          )}

          {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={busy !== null}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-blue-700 disabled:pointer-events-none disabled:opacity-60"
          >
            {busy === "pay" && <Loader2 size={16} className="animate-spin" />}
            Оплатить {total}
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={busy !== null}
            className="w-full text-center text-xs text-blue-600 hover:underline disabled:opacity-50"
          >
            {busy === "resend" ? "Отправляем..." : "Отправить код ещё раз"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
