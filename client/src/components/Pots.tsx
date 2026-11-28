import { Icon } from "@iconify/react";
import { Button } from "../ui/Button";

export default function Pots() {
  return (
    <div className="flex flex-col gap-400 p-300 bg-white rounded-xl max-w-[510px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-200">
          <div className="w-4 h-4 bg-green rounded-full"></div>
          <h2 className="text-preset-2">Savings</h2>
        </div>
        <Icon icon="local:dots-three" />
      </div>
      <div className="flex flex-col gap-200">
        <div className="flex items-center justify-between">
          <p className="text-preset-4 text-grey-500">Total Saved</p>
          <p className="text-preset-1">$159.00</p>
        </div>
        <div className="flex flex-col gap-3.25">
          <div className="bg-green w-full h-2 rounded-sm"></div>
          <div className="flex items-center justify-between">
            <p className="text-preset-5-bold">7.95%</p>
            <p className="text-preset-5">Target of $2,000</p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-200">
        <Button variant="secondary" className="w-full">
          + Add Money
        </Button>
        <Button variant="secondary" className="w-full">
          Withdraw
        </Button>
      </div>
    </div>
  );
}
