import { useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import "./company-registration.css";
import CompanyRegistrationForm from "./CompanyRegistrationForm";
import { cn } from "@/lib/utils";

export default function CompanyRegistrationDialog() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const open = pathname.replace(/\/$/, "") === "/fleet/register" || new URLSearchParams(search).get("register") === "1";
  const [reviewing, setReviewing] = useState(false);
  const [dialog, setDialog] = useState<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (!open) setReviewing(false);
    else if (reviewing) titleRef.current?.focus({ preventScroll: true });
  }, [open, reviewing]);

  useLayoutEffect(() => {
    if (!open || !dialog) return;

    const mobile = window.matchMedia("(width < 640px)");
    const viewport = window.visualViewport;
    const viewportMeta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    const originalViewport = viewportMeta?.content;
    let frame = 0;

    function updateViewport() {
      if (!dialog) return;
      // The software keyboard can shrink the visual viewport without changing dvh.
      const visible = mobile.matches && viewport?.scale === 1
        && viewport.height < window.innerHeight - 1;
      if (!visible) {
        dialog.style.removeProperty("--fleet-visible-height");
        dialog.style.removeProperty("--fleet-visible-top");
        return;
      }
      dialog.style.setProperty("--fleet-visible-height", `${viewport.height}px`);
      dialog.style.setProperty("--fleet-visible-top", `${Math.max(0, viewport.offsetTop)}px`);

      const focused = document.activeElement;
      const scroller = dialog.querySelector<HTMLDivElement>(".fleet-form-scroll");
      if (!(focused instanceof HTMLElement) || !scroller?.contains(focused)) return;
      const field = focused.getBoundingClientRect();
      const body = scroller.getBoundingClientRect();
      if (field.top < body.top + 8) scroller.scrollTop += field.top - body.top - 8;
      else if (field.bottom > body.bottom - 8) scroller.scrollTop += field.bottom - body.bottom + 8;
    }

    function scheduleViewportUpdate() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(updateViewport);
    }

    function setViewportFit() {
      if (viewportMeta && originalViewport !== undefined) {
        viewportMeta.content = mobile.matches
          ? `${originalViewport}, viewport-fit=cover`
          : originalViewport;
      }
      scheduleViewportUpdate();
    }

    setViewportFit();
    mobile.addEventListener("change", setViewportFit);
    viewport?.addEventListener("resize", scheduleViewportUpdate);
    viewport?.addEventListener("scroll", scheduleViewportUpdate);
    return () => {
      mobile.removeEventListener("change", setViewportFit);
      viewport?.removeEventListener("resize", scheduleViewportUpdate);
      viewport?.removeEventListener("scroll", scheduleViewportUpdate);
      window.cancelAnimationFrame(frame);
      dialog.style.removeProperty("--fleet-visible-height");
      dialog.style.removeProperty("--fleet-visible-top");
      if (viewportMeta && originalViewport !== undefined) viewportMeta.content = originalViewport;
    };
  }, [open, dialog]);

  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  const closeInvoker = useRef<HTMLElement | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  function requestClose() {
    if (busy) return;
    if (dirty) {
      closeInvoker.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setConfirmDiscard(true);
      return;
    }
    closeApplication();
  }
  function closeApplication() {
    setConfirmDiscard(false);
    setReviewing(false);
    setDirty(false);
    void navigate("/fleet", { replace: true, preventScrollReset: true });
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) requestClose();
      }}
    >
      <DialogContent
        ref={setDialog}
        showCloseButton={false}
        className="fleet-registration"
        onPointerDownOutside={(event) => {
          // Only the registration backdrop should request dismissal.
          const target = event.target;
          if (!(target instanceof HTMLElement) || target.dataset.slot !== "dialog-overlay") {
            event.preventDefault();
          }
        }}
        onOpenAutoFocus={() => {
          const active = document.activeElement;
          trigger.current =
            active instanceof HTMLElement && active !== document.body ? active : null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          // Visitors who opened the dialog from a link may have no trigger to return to.
          const target = trigger.current?.isConnected
            ? trigger.current
            : document.querySelector<HTMLElement>("[data-fleet-register]");
          target?.focus();
        }}
      >
        <header className="fleet-registration-header">
          <DialogTitle ref={titleRef} tabIndex={-1} className="md:text-xl">
            {reviewing ? "Review your application" : "Register your company"}
          </DialogTitle>
          <DialogDescription className={cn("fleet-registration-description md:pt-0", reviewing && "pb-3 pt-1")}>
            {reviewing ? "Check your details and documents before submitting. You’ll verify your company email next." : (
              <>
                <span className="fleet-desktop-description">Add your business details and documents. We’ll ask you to verify your company email before we begin reviewing your application.</span>
                <span className="fleet-mobile-description">Verify your company email after you submit your application.</span>
              </>
            )}
          </DialogDescription>
        </header>
        <Button type="button" variant="outline" size="icon" onClick={requestClose}
          disabled={busy} aria-label="Close company registration" className="fleet-close">
          <X aria-hidden="true" />
        </Button>
        <CompanyRegistrationForm
          reviewing={open && reviewing}
          onReviewChange={setReviewing}
          onClose={requestClose}
          onDirtyChange={setDirty}
          onBusyChange={setBusy}
        />
        <AlertDialog open={confirmDiscard} onOpenChange={setConfirmDiscard}>
          <AlertDialogContent
            className="fleet-registration-discard"
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              if (closeInvoker.current?.isConnected) closeInvoker.current.focus();
            }}
          >
            <AlertDialogHeader>
              <AlertDialogTitle>Discard this application?</AlertDialogTitle>
              <AlertDialogDescription>
                Your entered details and selected files have not been submitted. Keep editing to
                save your progress in this dialog.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="min-h-12">Keep editing</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                className="min-h-12"
                onClick={closeApplication}
              >
                Discard application
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </DialogContent>
    </Dialog>
  );
}
