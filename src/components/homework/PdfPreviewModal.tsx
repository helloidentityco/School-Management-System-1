import { PdfViewerDocument, PdfViewerModal } from '../lessons/PdfViewerModal';

export type PdfPreviewDocument = PdfViewerDocument;

interface PdfPreviewModalProps {
  document: PdfPreviewDocument | null;
  onClose: () => void;
}

export function PdfPreviewModal({ document, onClose }: PdfPreviewModalProps) {
  return <PdfViewerModal document={document} onClose={onClose} />;
}
