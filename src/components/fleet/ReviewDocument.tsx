import { useRef, useState } from "react";
import { Eye, FileText, ImageIcon, Minus, Plus, RotateCw, Scan, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useLocalFileUrl } from "./useLocalFileUrl";

function ImageViewer({ url, fileName }: Readonly<{ url: string; fileName: string }>) {
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<number>();
  const ratio = aspectRatio ?? 1;
  const sideways = rotation % 180 !== 0;

  return (
    <>
      <section className="h-[min(58dvh,32rem)] min-w-0 overflow-auto overscroll-contain rounded-lg bg-muted p-3 sm:p-6" aria-label="Image preview">
        <div
          className="relative overflow-clip"
          style={{ width: `${zoom}%`, aspectRatio: sideways ? 1 / ratio : ratio }}
        >
          {/* Scroll against the rotated bounds while sizing the image in its natural proportions. */}
          <img
            src={url}
            alt={fileName}
            className="absolute top-1/2 left-1/2 h-auto max-w-none"
            style={{
              width: sideways ? `${ratio * 100}%` : "100%",
              transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
            }}
            onLoad={({ currentTarget }) => {
              setAspectRatio(currentTarget.naturalWidth / currentTarget.naturalHeight);
            }}
          />
        </div>
      </section>
      <div className="flex items-center justify-center gap-2">
        <Button variant="ghost" size="icon" type="button" aria-label="Zoom out" disabled={zoom === 100} onClick={() => setZoom(zoom - 25)}>
          <Minus aria-hidden="true" />
        </Button>
        <output aria-label="Zoom level" className="w-12 text-center text-sm font-semibold tabular-nums">{zoom}%</output>
        <Button variant="ghost" size="icon" type="button" aria-label="Zoom in" disabled={zoom === 300} onClick={() => setZoom(zoom + 25)}>
          <Plus aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon" type="button" aria-label="Reset zoom" onClick={() => setZoom(100)}>
          <Scan aria-hidden="true" />
        </Button>
        <Button variant="ghost" size="icon" type="button" aria-label="Rotate clockwise" disabled={!aspectRatio}
          onClick={() => setRotation((angle) => (angle + 90) % 360)}>
          <RotateCw aria-hidden="true" />
        </Button>
      </div>
    </>
  );
}

function LocalImageViewer({ file }: Readonly<{ file: File }>) {
  const url = useLocalFileUrl(file);
  return url ? <ImageViewer key={url} url={url} fileName={file.name} /> : null;
}

function ImagePreview({ label, file }: Readonly<{ label: string; file: File }>) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [opening, setOpening] = useState(0);
  return (
    <Dialog onOpenChange={(open) => {
      if (open) setOpening((count) => count + 1);
    }}>
      <DialogTrigger asChild>
        <Button ref={trigger} variant="outline" size="sm" className="fleet-preview-button" type="button" aria-label={`Preview ${label}`}>
          <Eye aria-hidden="true" /> Preview
        </Button>
      </DialogTrigger>
      <DialogContent
        className="fleet-document-viewer max-h-[calc(100dvh-2rem)] max-w-[min(48rem,calc(100%-2rem))] gap-3 overflow-y-auto overscroll-contain p-4 sm:max-w-[min(48rem,calc(100%-2rem))]"
        showCloseButton={false}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <header className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0">
            <DialogTitle className="text-base leading-snug">{label}</DialogTitle>
            <DialogDescription className="mt-1 wrap-anywhere">{file.name}</DialogDescription>
          </div>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" type="button" aria-label="Close preview">
              <X aria-hidden="true" />
            </Button>
          </DialogClose>
        </header>
        <LocalImageViewer key={opening} file={file} />
      </DialogContent>
    </Dialog>
  );
}

export function ReviewDocument({ label, file }: Readonly<{ label: string; file?: File }>) {
  const isPdf = file?.type === "application/pdf";
  const pdfUrl = useLocalFileUrl(isPdf ? file : undefined);
  const Icon = isPdf || !file ? FileText : ImageIcon;
  return (
    <div className="fleet-review-document">
      <dt><span className="fleet-review-file-icon"><Icon aria-hidden="true" /></span>{label}</dt>
      <dd className="fleet-review-filename line-clamp-2 text-muted-foreground" title={file?.name}>{file?.name ?? "No file selected"}</dd>
      {file && <dd className="fleet-review-action">
        {isPdf ? pdfUrl && (
          <Button asChild variant="outline" size="sm" className="fleet-preview-button">
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" aria-label={`Preview ${label} PDF in a new tab`}>
              <Eye aria-hidden="true" /> Preview
            </a>
          </Button>
        ) : <ImagePreview label={label} file={file} />}
      </dd>}
    </div>
  );
}
