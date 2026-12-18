import { Button } from "../ui/Button";
import { ActionSelect } from "../ui/ActionSelect";
import { useState } from "react";
import EditPotModal from "./modals/EditPotModal";
import { usePots } from "../hooks/usePots";
import type { Pots as Pot } from "../types/pots";
import DeletePotModal from "./modals/DeletePotModal";
import WithdrawPotModal from "./modals/WithdrawPotModal";
import DepositPotModal from "./modals/DepositPotModal";
import { PotsSkeleton } from "./Skeletons/PotSkeleton";
import { formatCurrency, formatShortCurrency } from "../utils/money";
import emptyState from "../assets/images/svgs/empty.svg";

export default function Pots() {
  const [editingPot, setEditingPot] = useState<Pot | null>(null);
  const [deletingPot, setDeletingPot] = useState<Pot | null>(null);
  const [openingDepositPot, setIsOpenDepositPot] = useState<Pot | null>(null);
  const [openingWithdrawPot, setIsOpenWithdrawPot] = useState<Pot | null>(null);

  const { data: pots, isPending } = usePots();

  if (isPending) return <PotsSkeleton />;

  return (
    <>
      {pots?.pots.length === 0 && (
        <img
          src={emptyState}
          alt="No pots available"
          className="mx-auto block h-auto w-full max-w-[600px]"
        />
      )}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-300 ">
        {pots?.pots.map((pot) => (
          <div
            key={pot._id}
            className="flex flex-col gap-400 p-300 bg-white rounded-xl  w-full"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-200">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: pot.theme }}
                ></div>
                <h2 className="text-preset-2">{pot.name}</h2>
              </div>
              <ActionSelect
                ariaLabel="Pot actions"
                actions={[
                  { label: "Edit Pot", onSelect: () => setEditingPot(pot) },
                  {
                    label: "Delete Pot",
                    onSelect: () => setDeletingPot(pot),
                    destructive: true,
                    separatorBefore: true,
                  },
                ]}
              />
            </div>
            <div className="flex flex-col gap-200">
              <div className="flex items-center justify-between">
                <p className="text-preset-4 text-grey-500">Total Saved</p>
                <p className="text-preset-1">
                  {formatCurrency(pot.total, pot.currency)}
                </p>
              </div>
              <div className="flex flex-col gap-3.25">
                <div
                  className="h-2 w-full overflow-hidden rounded-sm bg-beige-100"
                  role="progressbar"
                  aria-label={`${pot.name} savings progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.min(pot.progression, 100)}
                >
                  <div
                    className="h-full rounded-sm"
                    style={{
                      width: `${Math.min(pot.progression, 100)}%`,
                      backgroundColor: pot.theme,
                    }}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-preset-5-bold">{pot.progression}%</p>
                  <p className="text-preset-5">
                    Target of {formatShortCurrency(pot.target, pot.currency)}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-200">
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => setIsOpenDepositPot(pot)}
              >
                + Add Money
              </Button>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => setIsOpenWithdrawPot(pot)}
              >
                Withdraw
              </Button>
            </div>
          </div>
        ))}
      </div>
      {editingPot && (
        <EditPotModal
          key={editingPot._id}
          isOpen
          onClose={() => setEditingPot(null)}
          pot={editingPot}
        />
      )}
      {deletingPot && (
        <DeletePotModal
          isOpen
          onClose={() => setDeletingPot(null)}
          pot={deletingPot}
        />
      )}

      {openingDepositPot && (
        <DepositPotModal
          isOpen
          onClose={() => setIsOpenDepositPot(null)}
          pot={openingDepositPot}
        />
      )}
      {openingWithdrawPot && (
        <WithdrawPotModal
          isOpen
          onClose={() => setIsOpenWithdrawPot(null)}
          pot={openingWithdrawPot}
        />
      )}
    </>
  );
}
