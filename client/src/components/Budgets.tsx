import { Icon } from "@iconify/react";
import jamesThompson from "../assets/images/avatars/james-thompson.jpg";
import { ActionSelect } from "../ui/ActionSelect";
import { useState } from "react";
import EditBudgetModal from "./modals/EditBudgetModal";

export default function Budgets() {
  const [isEditOpen, setIsEditOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col gap-250 p-400 bg-white rounded-xl max-w-152">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-200">
            <div className="w-4 h-4 bg-green rounded-full"></div>
            <h2 className="text-preset-2">Entertainment</h2>
          </div>
          <ActionSelect
            ariaLabel="Budget actions"
            actions={[
              { label: "Edit Budget", onSelect: () => setIsEditOpen(true) },
              {
                label: "Delete Budget",
                onSelect: () => {},
                destructive: true,
                separatorBefore: true,
              },
            ]}
          />
        </div>
        <div className="flex flex-col gap-200">
          <p className="text-preset-4 text-grey-500 text-start">
            Maximum of $50.00
          </p>
          <div className="w-full h-400 bg-beige-100 rounded-sm p-[4px]">
            <div className="w-full h-full bg-green rounded-sm"></div>
          </div>
          <div className="flex items-center justify-between gap-200">
            <div className="flex gap-200  w-full">
              <div className="w-[4px] bg-green min-h-10.75 rounded-lg"></div>
              <div className="flex flex-col gap-[4px]">
                <p className="text-preset-5 text-grey-500">Spent</p>
                <p className="text-preset-4-bold">$15.00</p>
              </div>
            </div>
            <div className="flex gap-200  w-full">
              <div className="w-[4px] bg-yellow min-h-10.75 rounded-lg"></div>
              <div className="flex flex-col gap-[4px]">
                <p className="text-preset-5 text-grey-500">Remaining</p>
                <p className="text-preset-4-bold">$35.00</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-250 rounded-xl p-250 bg-beige-100">
          <div className="flex items-center justify-between">
            <p className="text-preset-3">Latest Spending</p>
            <p className="text-preset-4 text-beige-500 flex items-center gap-150">
              <span>See All</span> <Icon icon="local:caret-right" />
            </p>
          </div>
          <div className="flex flex-col gap-150">
            <div className="flex items-center">
              <div className="flex items-center gap-200 w-full">
                <img
                  src={jamesThompson}
                  alt="James Thompson"
                  className="rounded-full w-400 h-400"
                />
                <p className="text-preset-5-bold">James Thompson</p>
              </div>
              <div className="flex flex-col gap-[4px] min-w-17">
                <p className="text-preset-5-bold text-end">-$5.00</p>
                <p className="text-preset-5 text-grey-500 text-end">
                  11 Aug 2024
                </p>
              </div>
            </div>
            <div className="w-full h-px bg-grey-500"></div>
            <div className="flex items-center">
              <div className="flex items-center gap-200 w-full">
                <img
                  src={jamesThompson}
                  alt="James Thompson"
                  className="rounded-full w-400 h-400"
                />
                <p className="text-preset-5-bold">James Thompson</p>
              </div>
              <div className="flex flex-col gap-[4px] min-w-17">
                <p className="text-preset-5-bold text-end">-$5.00</p>
                <p className="text-preset-5 text-grey-500 text-end">
                  11 Aug 2024
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <EditBudgetModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />
    </>
  );
}
