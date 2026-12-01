"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const CanadianDisclaimerDialog = ({ onDecision }) => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Open dialog on component mount
    setOpen(true);
  }, []);

  const handleAgree = () => {
    setOpen(false);
    onDecision(true);
  };

  const handleDisagree = () => {
    setOpen(false);
    onDecision(false);
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="sm:max-w-[600px] [&>button]:hidden"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogDescription className="text-base text-foreground space-y-4">
            <p className="font-semibold">
              Are you a Canadian person? If so, you may not proceed.
            </p>
            <p>
              These materials are not intended for, directed at or accessible by
              Canadian persons, or persons acting for the account or benefit of
              Canadian persons, even if they are located outside Canada. Please
              read the certification and definition below carefully and provide
              the information requested in order to receive these materials. If
              you cannot make the below certification, please choose "I do not
              agree" below.
            </p>
            <p className="text-sm">
              For purposes of this certification, the term "Canadian person"
              means a person or entity resident or located in any province or
              territory of Canada.
            </p>
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <p className="font-semibold text-sm">Certification</p>
              <p className="italic text-sm mt-2">
                "I am not a Canadian person, and I am not acting for the account
                or benefit of a Canadian person"
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-row gap-4 sm:gap-2">
          <button
            onClick={handleAgree}
            className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors font-semibold"
          >
            I agree
          </button>
          <button
            onClick={handleDisagree}
            className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors font-semibold"
          >
            I do not agree
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CanadianDisclaimerDialog;
