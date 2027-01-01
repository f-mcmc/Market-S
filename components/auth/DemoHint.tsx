import { DEMO_CODE, DEMO_MODE } from "@/lib/demo/mode";

/** Подсказка в формах входа: показывается только в демо-режиме. */
export function DemoHint({ kind }: { kind: "login" | "code" }) {
  if (!DEMO_MODE) return null;
  return (
    <p className="rounded-lg bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
      {kind === "code" ? (
        <>
          Демо-режим: письмо не отправляется, введите код <strong>{DEMO_CODE}</strong>.
        </>
      ) : (
        "Демо-режим: подойдут любой email и любой пароль. Настоящие данные вводить не нужно — пароль нигде не сохраняется."
      )}
    </p>
  );
}
