/** Плашка над шапкой: посетитель сразу видит, что магазин ненастоящий. */
export function DemoBar() {
  return (
    <p className="bg-amber-300 px-4 py-1.5 text-center text-xs font-medium text-neutral-900">
      Демо-магазин<span className="hidden sm:inline">: товары и цены условные</span>, заказы и оплата не выполняются
    </p>
  );
}
