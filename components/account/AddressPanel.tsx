import { DeliveryAddress } from "@/types/account";

export function AddressPanel({ address }: { address: DeliveryAddress | null }) {
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-neutral-900">Мой адрес доставки</h2>
      </div>

      {!address ? (
        <p className="text-sm text-neutral-500">Адрес появится здесь после первого заказа с доставкой.</p>
      ) : (
      <div className="max-w-2xl rounded-2xl border border-neutral-200 p-6">
        <p className="font-semibold text-neutral-900">{address.fullName}</p>

        <div className="mt-4 grid grid-cols-1 gap-4 text-sm text-neutral-600 sm:grid-cols-3">
          <div>{address.address}</div>
          <div>{address.phone}</div>
          <div>{address.email}</div>
        </div>
      </div>
      )}
    </div>
  );
}
