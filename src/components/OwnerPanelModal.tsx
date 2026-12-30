import React, { useEffect, useState } from 'react';
import {
  Bell,
  Box,
  Download,
  Gem,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { extract3dEmbedUrl } from '../lib/embed3d';
import {
  getCatalogNumber,
  getPieceImages,
  MAX_PRODUCT_IMAGES,
  mergeGemstoneTypes,
  mergeProductCategories,
  PRECIOUS_METALS,
  suggestNextCatalogNumber,
} from '../data/jewelry';
import type {
  GemstoneType,
  JewelryPiece,
  PreciousMetal,
  ProductCategory,
} from '../data/jewelry';
import { resolveMediaUrl } from '../data/mediaAssets';
import type {
  CraftProcessStep,
  HomeServiceItem,
  ServicePriceItem,
  SiteContent,
} from '../data/workshop';
import {
  deleteProductData,
  isBackendAvailable,
  restoreDefaultProductsData,
  saveProductData,
  saveSiteContentData,
  updateStaticOwnerPin,
  verifyOwnerPin,
} from '../lib/workshopClient';

interface OwnerPanelModalProps {
  isOpen: boolean;
  products: JewelryPiece[];
  siteContent: SiteContent;
  onClose: () => void;
  onCatalogUpdated: () => Promise<void>;
  onSiteContentUpdated: (next: SiteContent) => void;
  onAnnouncementsUpdated?: () => void;
}

type OwnerTab =
  | 'katalog'
  | 'strona-glowna'
  | 'cennik'
  | 'opinie'
  | 'o-pracowni'
  | 'kontakt'
  | 'zapytania';

const PIN_SESSION_KEY = 'jw_owner_pin_session';

const INPUT_CLASS =
  'h-10 w-full border border-white/15 bg-[#111113] px-3 text-sm text-[#FAF9F6] placeholder:text-[#7F7A70] focus:border-[#C8A97E] focus:outline-none transition-colors';
const INPUT_COMPACT_CLASS =
  'h-9 w-full border border-white/15 bg-[#111113] px-2.5 text-xs text-[#FAF9F6] placeholder:text-[#7F7A70] focus:border-[#C8A97E] focus:outline-none transition-colors';
const TEXTAREA_CLASS =
  'w-full border border-white/15 bg-[#111113] p-3 text-sm text-[#FAF9F6] placeholder:text-[#7F7A70] focus:border-[#C8A97E] focus:outline-none transition-colors';
const TEXTAREA_COMPACT_CLASS =
  'w-full border border-white/15 bg-[#111113] p-2.5 text-xs text-[#FAF9F6] placeholder:text-[#7F7A70] focus:border-[#C8A97E] focus:outline-none transition-colors';
const LABEL_CLASS = 'block text-xs font-medium text-[#D4CFC5] mb-1.5';
const SECTION_CARD_CLASS = 'border border-white/10 bg-[#18181B] p-5 space-y-4';
const PRIMARY_BTN_CLASS =
  'inline-flex items-center justify-center gap-2 bg-[#C8A97E] px-6 py-3 text-xs font-semibold text-[#111113] transition-colors hover:bg-[#D8BC95] disabled:opacity-60 cursor-pointer';
const SECONDARY_BTN_CLASS =
  'inline-flex items-center justify-center gap-1.5 border border-white/15 bg-[#111113] px-3.5 py-1.5 text-xs font-medium text-[#E6E2D8] transition-colors hover:border-[#C8A97E]/60 hover:text-[#FAF9F6] disabled:opacity-40 cursor-pointer';

async function readImageOrLosslessSvg(file: File): Promise<string> {
  const isSvg =
    file.type === 'image/svg+xml' || file.name.toLowerCase().endsWith('.svg');
  if (isSvg) {
    const rawSvg = await file.text();
    if (!/<svg[\s>]/i.test(rawSvg)) {
      throw new Error('Wybrany plik SVG nie zawiera prawidłowego znacznika <svg>.');
    }
    const sanitized = rawSvg
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
      .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(href|xlink:href)\s*=\s*(["'])\s*javascript:[^"']*\2/gi, '');
    const bytes = new TextEncoder().encode(sanitized);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return `data:image/svg+xml;base64,${btoa(binary)}`;
  }
  return compressImageFile(file);
}

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Nie udało się odczytać pliku zdjęcia.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Wybrany plik nie jest prawidłowym obrazem.'));
      img.onload = () => {
        const maxSide = 1400;
        let width = img.width;
        let height = img.height;

        if (width > maxSide || height > maxSide) {
          if (width > height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Błąd przetwarzania obrazu w przeglądarce.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const OwnerPanelModal: React.FC<OwnerPanelModalProps> = ({
  isOpen,
  products,
  siteContent,
  onClose,
  onCatalogUpdated,
  onSiteContentUpdated,
}) => {
  const [pin, setPin] = useState('');
  const [verifiedPin, setVerifiedPin] = useState<string | null>(() =>
    typeof window !== 'undefined' ? sessionStorage.getItem(PIN_SESSION_KEY) : null
  );
  const [authError, setAuthError] = useState<string | null>(null);
  const [checkingPin, setCheckingPin] = useState(false);

  const [activeTab, setActiveTab] = useState<OwnerTab>('katalog');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Catalog Add/Edit State
  const [catalogSubTab, setCatalogSubTab] = useState<
    'list' | 'add' | 'edit' | 'categories' | 'gemstones'
  >('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [inlineCategoryOpen, setInlineCategoryOpen] = useState(false);
  const [inlineCategoryName, setInlineCategoryName] = useState('');
  const [newGemstoneName, setNewGemstoneName] = useState('');
  const [inlineGemstoneOpen, setInlineGemstoneOpen] = useState(false);
  const [inlineGemstoneName, setInlineGemstoneName] = useState('');
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('Pierścionki');
  const [prodMetal, setProdMetal] = useState<PreciousMetal>('Złoto żółte 585');
  const [prodGemstone, setProdGemstone] = useState<GemstoneType>('Diament / Brylant');
  const [prodSpecs, setProdSpecs] = useState('');
  const [prodWeight, setProdWeight] = useState('');
  const [prodCatalogNumber, setProdCatalogNumber] = useState('');
  const [prodLeadTime, setProdLeadTime] = useState('10–14 dni roboczych');
  const [prodAvailability, setProdAvailability] =
    useState<JewelryPiece['availability']>('Dostępny w pracowni');
  const [prodNote, setProdNote] = useState('');
  const [prodImages, setProdImages] = useState<(string | null)[]>([null, null, null]);
  const [prodModel3dInput, setProdModel3dInput] = useState('');
  const [show3dPreview, setShow3dPreview] = useState(false);
  const [sendPushOnNew, setSendPushOnNew] = useState(true);

  // Editable Site Content Draft
  const [draftContent, setDraftContent] = useState<SiteContent>(siteContent);
  const availableCategories = mergeProductCategories(draftContent.productCategories, products);
  const availableGemstones = mergeGemstoneTypes(draftContent.gemstoneTypes, products);
  const [heroImageUpload, setHeroImageUpload] = useState<string | null>(null);
  const [aboutImageUpload, setAboutImageUpload] = useState<string | null>(null);
  const [logoImageUpload, setLogoImageUpload] = useState<string | null>(null);

  const [backendMode, setBackendMode] = useState<'server' | 'static' | null>(null);
  const [newStaticPin, setNewStaticPin] = useState('');

  // Push Broadcast
  const [pushTitle, setPushTitle] = useState('Nowość w pracowni Jubiler Wołoska');
  const [pushMessage, setPushMessage] = useState('');
  const [pushCategory, setPushCategory] = useState('Pierścionki');

  useEffect(() => {
    setDraftContent(siteContent);
  }, [siteContent, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    isBackendAvailable().then((hasBackend) => {
      setBackendMode(hasBackend ? 'server' : 'static');
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const clearMessages = () => {
    setFeedback(null);
    setErrorMsg(null);
  };

  const handleVerifyPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setCheckingPin(true);
    try {
      const result = await verifyOwnerPin(pin);
      setBackendMode(result.mode);
      if (!result.valid) {
        setAuthError(result.error || 'Nieprawidłowy kod dostępu.');
        return;
      }
      const cleanPin = pin.trim();
      setVerifiedPin(cleanPin);
      sessionStorage.setItem(PIN_SESSION_KEY, cleanPin);
      setPin('');
    } catch {
      setAuthError('Nie udało się zweryfikować kodu PIN.');
    } finally {
      setCheckingPin(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(PIN_SESSION_KEY);
    setVerifiedPin(null);
    clearMessages();
  };

  const handleChangeStaticPin = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    const clean = newStaticPin.trim();
    if (clean.length < 4) {
      setErrorMsg('Nowy kod PIN powinien mieć co najmniej 4 znaki.');
      return;
    }
    updateStaticOwnerPin(clean);
    setVerifiedPin(clean);
    sessionStorage.setItem(PIN_SESSION_KEY, clean);
    setNewStaticPin('');
    setFeedback('Zaktualizowano lokalny kod PIN w tej przeglądarce.');
  };

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      products,
      siteContent,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `jubiler-woloska-kopia-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setFeedback('Pobrano plik kopii zapasowej JSON (katalog i cała treść strony).');
  };

  const resetProductForm = () => {
    setEditingId(null);
    setProdName('');
    setProdCategory(availableCategories[0] || 'Pierścionki');
    setInlineCategoryOpen(false);
    setInlineCategoryName('');
    setInlineGemstoneOpen(false);
    setInlineGemstoneName('');
    setProdMetal('Złoto żółte 585');
    setProdGemstone(availableGemstones[0] || 'Diament / Brylant');
    setProdSpecs('');
    setProdWeight('');
    setProdCatalogNumber(suggestNextCatalogNumber(products));
    setProdLeadTime('10–14 dni roboczych');
    setProdAvailability('Dostępny w pracowni');
    setProdNote('');
    setProdImages([null, null, null]);
    setProdModel3dInput('');
    setShow3dPreview(false);
  };

  const startEditProduct = (item: JewelryPiece, index?: number) => {
    clearMessages();
    setEditingId(item.id);
    setProdName(item.name);
    setProdCategory(item.category);
    setInlineCategoryOpen(false);
    setInlineCategoryName('');
    setInlineGemstoneOpen(false);
    setInlineGemstoneName('');
    setProdMetal(item.metal);
    setProdGemstone(item.gemstone);
    setProdSpecs(item.gemstoneSpecs);
    setProdWeight(item.weightGrams);
    setProdCatalogNumber(getCatalogNumber(item, index));
    setProdLeadTime(item.leadTime);
    setProdAvailability(item.availability);
    setProdNote(item.craftDetails || item.shortNote);
    const existingImgs = getPieceImages(item);
    setProdImages([
      existingImgs[0] || null,
      existingImgs[1] || null,
      existingImgs[2] || null,
    ]);
    setProdModel3dInput(item.model3dUrl || '');
    setShow3dPreview(false);
    setCatalogSubTab('edit');
  };

  const handleUploadProductImages = async (files: FileList | null, targetSlot: number) => {
    if (!files || files.length === 0) return;
    clearMessages();
    try {
      const selected = Array.from(files).slice(0, MAX_PRODUCT_IMAGES);
      const compressed = await Promise.all(selected.map((file) => compressImageFile(file)));
      setProdImages((prev) => {
        const next = [...prev];
        if (compressed.length === 1) {
          next[targetSlot] = compressed[0];
          return next;
        }
        let cursor = targetSlot;
        for (const dataUrl of compressed) {
          if (cursor < MAX_PRODUCT_IMAGES) {
            next[cursor] = dataUrl;
            cursor += 1;
          } else {
            const emptyIdx = next.findIndex((slot) => !slot);
            if (emptyIdx !== -1) next[emptyIdx] = dataUrl;
          }
        }
        return next;
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Błąd odczytu zdjęcia.');
    }
  };

  const handleRemoveProductImage = (slotIndex: number) => {
    setProdImages((prev) => {
      const remaining = prev.filter((_, idx) => idx !== slotIndex).filter((s): s is string => Boolean(s));
      return [remaining[0] || null, remaining[1] || null, remaining[2] || null];
    });
  };

  const handleMakePrimaryImage = (slotIndex: number) => {
    setProdImages((prev) => {
      const chosen = prev[slotIndex];
      if (!chosen) return prev;
      const others = prev.filter((_, idx) => idx !== slotIndex).filter((s): s is string => Boolean(s));
      const reordered = [chosen, ...others];
      return [reordered[0] || null, reordered[1] || null, reordered[2] || null];
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifiedPin) return;
    clearMessages();

    const isEditing = catalogSubTab === 'edit' && editingId;
    const validImages = prodImages
      .map((img) => (img || '').trim())
      .filter(Boolean)
      .slice(0, MAX_PRODUCT_IMAGES);

    if (validImages.length === 0) {
      setErrorMsg('Dodaj co najmniej jedno zdjęcie biżuterii (możesz dodać do 3 zdjęć).');
      return;
    }

    const trimmed3dInput = prodModel3dInput.trim();
    const parsed3dUrl = trimmed3dInput ? extract3dEmbedUrl(trimmed3dInput) : null;
    if (trimmed3dInput && !parsed3dUrl) {
      setErrorMsg(
        'Wklej prawidłowy kod <iframe> (np. z iJewel3D) lub adres https:// modelu 3D.'
      );
      return;
    }

    setSaving(true);
    try {
      const result = await saveProductData(verifiedPin, isEditing ? editingId : null, {
        catalogNumber: prodCatalogNumber.trim() || suggestNextCatalogNumber(products),
        name: prodName,
        category: prodCategory,
        metal: prodMetal,
        gemstone: prodGemstone,
        gemstoneSpecs: prodSpecs || prodGemstone,
        weightGrams: prodWeight || '—',
        leadTime: prodLeadTime,
        availability: prodAvailability,
        shortNote: prodNote,
        craftDetails: prodNote,
        imageDataUrl: validImages[0],
        imagesDataUrls: validImages,
        model3dUrl: parsed3dUrl || (isEditing ? '' : undefined),
        sendPush: !isEditing && sendPushOnNew,
      });

      if (!result.ok) {
        if (result.unauthorized) handleLogout();
        setErrorMsg(result.error || 'Nie udało się zapisać zmian w wyrobie.');
        return;
      }

      await onCatalogUpdated();
      setFeedback(
        isEditing
          ? `Zaktualizowano wzór „${prodName}”.`
          : `Dodano nowy wzór „${prodName}” do galerii.`
      );
      resetProductForm();
      setCatalogSubTab('list');
    } catch {
      setErrorMsg('Nie udało się zapisać zmian w katalogu.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!verifiedPin) return;
    clearMessages();
    const ok = await deleteProductData(verifiedPin, id);
    if (ok) {
      await onCatalogUpdated();
      setFeedback('Usunięto wzór z galerii.');
    }
  };

  const handleRestoreDefaultProducts = async () => {
    if (!verifiedPin) return;
    clearMessages();
    await restoreDefaultProductsData(verifiedPin);
    await onCatalogUpdated();
    setFeedback('Przywrócono brakujące wzory domyślne.');
  };

  const saveSiteContent = async (
    patch: Partial<SiteContent> & {
      heroImageDataUrl?: string;
      aboutImageDataUrl?: string;
      logoImageDataUrl?: string;
    },
    successLabel: string
  ) => {
    if (!verifiedPin) return;
    clearMessages();
    setSaving(true);
    try {
      const result = await saveSiteContentData(verifiedPin, patch);
      if (!result.ok) {
        if (result.unauthorized) handleLogout();
        setErrorMsg(result.error || 'Nie udało się zapisać zmian.');
        return;
      }
      if (result.siteContent) {
        onSiteContentUpdated(result.siteContent);
      }
      setHeroImageUpload(null);
      setAboutImageUpload(null);
      setLogoImageUpload(null);
      setFeedback(successLabel);
    } catch {
      setErrorMsg('Nie udało się zapisać zmian.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async (rawName: string, selectAfterAdd = false) => {
    const clean = rawName.trim();
    clearMessages();
    if (!clean) {
      setErrorMsg('Wpisz nazwę nowej kategorii (np. Kolczyki lub Bransoletki).');
      return;
    }
    if (clean.toLocaleLowerCase('pl-PL') === 'wszystkie') {
      setErrorMsg('Nazwa „Wszystkie” jest zarezerwowana dla pełnej listy wyrobów.');
      return;
    }
    const existing = availableCategories.find(
      (cat) => cat.toLocaleLowerCase('pl-PL') === clean.toLocaleLowerCase('pl-PL')
    );
    if (existing) {
      if (selectAfterAdd) {
        setProdCategory(existing);
        setInlineCategoryName('');
        setInlineCategoryOpen(false);
      }
      setFeedback(`Kategoria „${existing}” już istnieje na liście.`);
      return;
    }

    const nextCategories = [...availableCategories, clean];
    setDraftContent((prev) => ({ ...prev, productCategories: nextCategories }));
    await saveSiteContent(
      { productCategories: nextCategories },
      `Dodano nową kategorię „${clean}”.`
    );
    if (selectAfterAdd) {
      setProdCategory(clean);
      setInlineCategoryName('');
      setInlineCategoryOpen(false);
    } else {
      setNewCategoryName('');
    }
  };

  const handleDeleteCategory = async (categoryToRemove: string) => {
    clearMessages();
    if (availableCategories.length <= 1) {
      setErrorMsg('W galerii musi pozostać co najmniej jedna kategoria produktów.');
      return;
    }
    const assignedCount = products.filter((p) => p.category === categoryToRemove).length;
    if (assignedCount > 0) {
      setErrorMsg(
        `Kategoria „${categoryToRemove}” jest przypisana do ${assignedCount} wyrobów. Zmień najpierw ich kategorię, aby ją usunąć.`
      );
      return;
    }

    const nextCategories = availableCategories.filter((cat) => cat !== categoryToRemove);
    setDraftContent((prev) => ({ ...prev, productCategories: nextCategories }));
    await saveSiteContent(
      { productCategories: nextCategories },
      `Usunięto kategorię „${categoryToRemove}”.`
    );
    if (prodCategory === categoryToRemove && nextCategories[0]) {
      setProdCategory(nextCategories[0]);
    }
  };

  const handleAddGemstone = async (rawName: string, selectAfterAdd = false) => {
    const clean = rawName.trim();
    clearMessages();
    if (!clean) {
      setErrorMsg('Wpisz nazwę nowego kamienia (np. Opal, Topaz, Rubin, Ametyst).');
      return;
    }
    if (clean.toLocaleLowerCase('pl-PL') === 'wszystkie kamienie') {
      setErrorMsg('Nazwa „Wszystkie kamienie” jest zarezerwowana dla pełnej listy wyrobów.');
      return;
    }
    const existing = availableGemstones.find(
      (gem) => gem.toLocaleLowerCase('pl-PL') === clean.toLocaleLowerCase('pl-PL')
    );
    if (existing) {
      if (selectAfterAdd) {
        setProdGemstone(existing);
        setInlineGemstoneName('');
        setInlineGemstoneOpen(false);
      }
      setFeedback(`Kamień „${existing}” już istnieje na liście.`);
      return;
    }

    const nextGemstones = [...availableGemstones, clean];
    setDraftContent((prev) => ({ ...prev, gemstoneTypes: nextGemstones }));
    await saveSiteContent(
      { gemstoneTypes: nextGemstones },
      `Dodano nowy typ kamienia „${clean}”.`
    );
    if (selectAfterAdd) {
      setProdGemstone(clean);
      setInlineGemstoneName('');
      setInlineGemstoneOpen(false);
    } else {
      setNewGemstoneName('');
    }
  };

  const handleDeleteGemstone = async (gemstoneToRemove: string) => {
    clearMessages();
    if (availableGemstones.length <= 1) {
      setErrorMsg('Na liście musi pozostać co najmniej jeden typ kamienia.');
      return;
    }
    const assignedCount = products.filter((p) => p.gemstone === gemstoneToRemove).length;
    if (assignedCount > 0) {
      setErrorMsg(
        `Kamień „${gemstoneToRemove}” jest przypisany do ${assignedCount} wyrobów. Zmień najpierw kamień w tych wyrobach, aby go usunąć.`
      );
      return;
    }

    const nextGemstones = availableGemstones.filter((gem) => gem !== gemstoneToRemove);
    setDraftContent((prev) => ({ ...prev, gemstoneTypes: nextGemstones }));
    await saveSiteContent(
      { gemstoneTypes: nextGemstones },
      `Usunięto typ kamienia „${gemstoneToRemove}”.`
    );
    if (prodGemstone === gemstoneToRemove && nextGemstones[0]) {
      setProdGemstone(nextGemstones[0]);
    }
  };

  // Home services helpers
  const updateHomeService = (idx: number, field: keyof HomeServiceItem, value: string) => {
    setDraftContent((prev) => {
      const next = [...prev.homeServices];
      next[idx] = { ...next[idx], [field]: value };
      return { ...prev, homeServices: next };
    });
  };

  const addHomeService = () => {
    setDraftContent((prev) => {
      const nextNum = String(prev.homeServices.length + 1).padStart(2, '0');
      return {
        ...prev,
        homeServices: [
          ...prev.homeServices,
          {
            index: nextNum,
            title: 'Nowa usługa jubilerska',
            description: 'Krótki opis oferowanej usługi w pracowni.',
          },
        ],
      };
    });
  };

  const removeHomeService = (idx: number) => {
    setDraftContent((prev) => {
      if (prev.homeServices.length <= 1) return prev;
      return {
        ...prev,
        homeServices: prev.homeServices.filter((_, i) => i !== idx),
      };
    });
  };

  // Process steps helpers
  const updateProcessStep = (idx: number, field: keyof CraftProcessStep, value: string) => {
    setDraftContent((prev) => {
      const next = [...prev.processSection.steps];
      next[idx] = { ...next[idx], [field]: value };
      return {
        ...prev,
        processSection: { ...prev.processSection, steps: next },
      };
    });
  };

  const addProcessStep = () => {
    setDraftContent((prev) => {
      const nextNum = `${String(prev.processSection.steps.length + 1).padStart(2, '0')}.`;
      return {
        ...prev,
        processSection: {
          ...prev.processSection,
          steps: [
            ...prev.processSection.steps,
            {
              step: nextNum,
              title: 'Nowy etap realizacji',
              description: 'Opis kolejnego etapu pracy nad projektem.',
            },
          ],
        },
      };
    });
  };

  const removeProcessStep = (idx: number) => {
    setDraftContent((prev) => {
      if (prev.processSection.steps.length <= 1) return prev;
      return {
        ...prev,
        processSection: {
          ...prev.processSection,
          steps: prev.processSection.steps.filter((_, i) => i !== idx),
        },
      };
    });
  };

  // Price rows helpers
  const updatePriceRow = (
    listKey: 'servicePrices' | 'bespokePrices',
    idx: number,
    field: keyof ServicePriceItem,
    value: string
  ) => {
    setDraftContent((prev) => {
      const copy = [...prev[listKey]];
      copy[idx] = { ...copy[idx], [field]: value };
      return { ...prev, [listKey]: copy };
    });
  };

  const addPriceRow = (listKey: 'servicePrices' | 'bespokePrices') => {
    setDraftContent((prev) => ({
      ...prev,
      [listKey]: [
        ...prev[listKey],
        {
          service: 'Nowa usługa',
          details: 'Opis zakresu prac',
          price: 'od 100 zł',
          turnaround: '1–3 dni',
        },
      ],
    }));
  };

  const removePriceRow = (listKey: 'servicePrices' | 'bespokePrices', idx: number) => {
    setDraftContent((prev) => ({
      ...prev,
      [listKey]: prev[listKey].filter((_, i) => i !== idx),
    }));
  };

  const handleBroadcastPush = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pushMessage.trim()) {
      setErrorMsg('Wpisz treść powiadomienia o nowości.');
      return;
    }
    clearMessages();
    setSaving(true);
    try {
      if (await isBackendAvailable()) {
        const res = await fetch('./api/push/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: pushTitle,
            message: pushMessage,
            category: pushCategory,
            publishAnnouncement: true,
          }),
        });
        const data = await res.json();
        if (res.ok) {
          setFeedback(
            `Opublikowano ogłoszenie i wysłano powiadomienie push (dostarczono do ${data.delivered ?? 0} urządzeń).`
          );
          setPushMessage('');
        }
      } else {
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          new Notification(pushTitle, {
            body: pushMessage,
            icon: './pwa-192x192.png',
          });
        }
        setFeedback(
          'W trybie statycznym (GitHub Pages) podgląd powiadomienia działa wyłącznie lokalnie — wysyłka do wszystkich subskrybentów wymaga serwera Node.js.'
        );
        setPushMessage('');
      }
    } catch {
      setErrorMsg('Nie udało się wysłać powiadomienia.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-panel-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-5xl overflow-y-auto bg-[#141416] border border-white/12 p-5 sm:p-8 shadow-2xl text-[#FAF9F6]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C8A97E]">
              Pełna edycja strony pracowni
            </p>
            <h2
              id="owner-panel-title"
              className="mt-1 font-serif text-2xl md:text-3xl font-medium text-[#FAF9F6]"
            >
              Panel właściciela
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {verifiedPin && (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 border border-white/15 bg-[#18181B] px-3 py-1.5 text-xs text-[#C7C1B5] hover:border-[#C8A97E]/60 hover:text-[#FAF9F6] transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Wyloguj
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Zamknij panel właściciela"
              className="p-1.5 text-[#A8A29E] hover:text-[#FAF9F6] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {!verifiedPin ? (
          <form onSubmit={handleVerifyPin} className="mt-6 max-w-sm space-y-4">
            <div className="flex items-center gap-2.5 text-sm text-[#C7C1B5]">
              <Lock className="h-4 w-4 text-[#C8A97E] shrink-0" aria-hidden="true" />
              <span>
                Wpisz kod PIN pracowni, aby ręcznie edytować wszystkie sekcje, usługi, cennik,
                zdjęcia oraz katalog wyrobów.
              </span>
            </div>
            <div>
              <label htmlFor="owner-pin-input" className={LABEL_CLASS}>
                Kod PIN pracowni
              </label>
              <input
                id="owner-pin-input"
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="••••"
                required
                className="h-11 w-full border border-white/15 bg-[#111113] px-3 text-sm text-[#FAF9F6] focus:border-[#C8A97E] focus:outline-none"
              />
            </div>
            {authError && (
              <p className="text-xs text-red-300 bg-red-950/50 border border-red-400/30 px-3 py-2">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={checkingPin}
              className={PRIMARY_BTN_CLASS}
            >
              {checkingPin ? 'Sprawdzanie...' : 'Odblokuj panel'}
            </button>
          </form>
        ) : (
          <div className="mt-5">
            {/* Section Navigation */}
            <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
              {(
                [
                  { id: 'katalog', label: `Galeria (${products.length})` },
                  { id: 'strona-glowna', label: 'Strona główna i Usługi' },
                  { id: 'cennik', label: 'Cennik' },
                  { id: 'opinie', label: `Opinie (${draftContent.reviewsSection.reviews.length})` },
                  { id: 'o-pracowni', label: 'O pracowni' },
                  { id: 'kontakt', label: 'Kontakt i Dojazd' },
                  { id: 'zapytania', label: 'Powiadomienia Push' },
                ] as { id: OwnerTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    clearMessages();
                  }}
                  className={`border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-[#C8A97E] bg-[#C8A97E] text-[#111113] font-semibold'
                      : 'border-white/12 bg-[#18181B] text-[#C7C1B5] hover:border-[#C8A97E]/50 hover:text-[#FAF9F6]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {backendMode === 'static' && (
              <div className="mt-4 border border-white/10 bg-[#18181B] p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <p className="text-xs text-[#C7C1B5] leading-relaxed max-w-2xl">
                    <strong className="text-[#FAF9F6]">Tryb statyczny (GitHub Pages):</strong>{' '}
                    zmiany zapisują się w pamięci tej przeglądarki (IndexedDB). Aby przenieść je
                    między urządzeniami lub wgrać na stałe do kodu, pobierz kopię zapasową JSON.
                  </p>
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className={SECONDARY_BTN_CLASS}
                  >
                    <Download className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                    Pobierz kopię JSON
                  </button>
                </div>
                <form
                  onSubmit={handleChangeStaticPin}
                  className="flex flex-wrap items-center gap-2 pt-2.5 border-t border-white/10"
                >
                  <KeyRound className="h-3.5 w-3.5 text-[#C8A97E] shrink-0" aria-hidden="true" />
                  <label htmlFor="static-pin-change" className="text-xs text-[#C7C1B5]">
                    Zmień PIN w tej przeglądarce:
                  </label>
                  <input
                    id="static-pin-change"
                    type="password"
                    value={newStaticPin}
                    onChange={(e) => setNewStaticPin(e.target.value)}
                    placeholder="Nowy PIN (min. 4 znaki)"
                    className="h-8 border border-white/15 bg-[#111113] px-2.5 text-xs text-[#FAF9F6] focus:border-[#C8A97E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-[#C8A97E] px-3 py-1 text-xs font-semibold text-[#111113] hover:bg-[#D8BC95] transition-colors cursor-pointer"
                  >
                    Zapisz PIN
                  </button>
                </form>
              </div>
            )}

            {feedback && (
              <p className="mt-4 border border-[#C8A97E]/40 bg-[#C8A97E]/10 px-4 py-2.5 text-xs text-[#FAF9F6]">
                {feedback}
              </p>
            )}
            {errorMsg && (
              <p className="mt-4 border border-red-400/35 bg-red-950/50 px-4 py-2.5 text-xs text-red-200">
                {errorMsg}
              </p>
            )}

            {/* TAB 1: KATALOG */}
            {activeTab === 'katalog' && (
              <div className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        clearMessages();
                        resetProductForm();
                        setCatalogSubTab('list');
                      }}
                      className={`border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        catalogSubTab === 'list'
                          ? 'border-[#C8A97E] bg-[#C8A97E]/15 text-[#FAF9F6]'
                          : 'border-white/12 bg-[#18181B] text-[#C7C1B5] hover:text-[#FAF9F6]'
                      }`}
                    >
                      Lista wyrobów
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearMessages();
                        resetProductForm();
                        setCatalogSubTab('add');
                      }}
                      className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        catalogSubTab === 'add'
                          ? 'border-[#C8A97E] bg-[#C8A97E]/15 text-[#FAF9F6]'
                          : 'border-white/12 bg-[#18181B] text-[#C7C1B5] hover:text-[#FAF9F6]'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Dodaj nowy wyrób
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearMessages();
                        setCatalogSubTab('categories');
                      }}
                      className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        catalogSubTab === 'categories'
                          ? 'border-[#C8A97E] bg-[#C8A97E]/15 text-[#FAF9F6]'
                          : 'border-white/12 bg-[#18181B] text-[#C7C1B5] hover:text-[#FAF9F6]'
                      }`}
                    >
                      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                      Kategorie ({availableCategories.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        clearMessages();
                        setCatalogSubTab('gemstones');
                      }}
                      className={`inline-flex items-center gap-1.5 border px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                        catalogSubTab === 'gemstones'
                          ? 'border-[#C8A97E] bg-[#C8A97E]/15 text-[#FAF9F6]'
                          : 'border-white/12 bg-[#18181B] text-[#C7C1B5] hover:text-[#FAF9F6]'
                      }`}
                    >
                      <Gem className="h-3.5 w-3.5" aria-hidden="true" />
                      Kamienie ({availableGemstones.length})
                    </button>
                  </div>

                  {catalogSubTab === 'list' && (
                    <button
                      type="button"
                      onClick={handleRestoreDefaultProducts}
                      className={SECONDARY_BTN_CLASS}
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                      Przywróć domyślne wzory
                    </button>
                  )}
                </div>

                {catalogSubTab === 'categories' ? (
                  <div className="space-y-5">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAddCategory(newCategoryName, false);
                      }}
                      className={SECTION_CARD_CLASS}
                    >
                      <div>
                        <h3 className="text-base font-medium text-[#FAF9F6]">
                          Dodaj nową kategorię produktów
                        </h3>
                        <p className="mt-1 text-xs text-[#A8A29E]">
                          Nowe kategorie natychmiast pojawiają się jako zakładki filtrów w galerii
                          oraz w formularzu dodawania wyrobów.
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={newCategoryName}
                          onChange={(e) => setNewCategoryName(e.target.value)}
                          placeholder="np. Kolczyki, Bransoletki, Obrączki ślubne, Zawieszki..."
                          className="h-11 flex-1 border border-white/15 bg-[#111113] px-3 text-sm text-[#FAF9F6] placeholder:text-[#7F7A70] focus:border-[#C8A97E] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex h-11 items-center justify-center gap-2 bg-[#C8A97E] px-5 text-xs font-semibold text-[#111113] transition-colors hover:bg-[#D8BC95] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Dodaj kategorię
                        </button>
                      </div>
                    </form>

                    <div className="border border-white/10 bg-[#18181B]">
                      <div className="border-b border-white/10 px-4 py-3 text-xs font-medium text-[#C7C1B5]">
                        Aktywne kategorie w galerii ({availableCategories.length})
                      </div>
                      <ul className="divide-y divide-white/10">
                        {availableCategories.map((cat) => {
                          const count = products.filter((p) => p.category === cat).length;
                          const canDelete = count === 0 && availableCategories.length > 1;
                          return (
                            <li
                              key={cat}
                              className="flex items-center justify-between gap-4 px-4 py-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#FAF9F6] truncate">{cat}</p>
                                <p className="text-xs text-[#A8A29E] tabular-nums">
                                  {count === 0
                                    ? 'Brak przypisanych wyrobów'
                                    : count === 1
                                    ? '1 przypisany wyrób'
                                    : count % 10 >= 2 &&
                                      count % 10 <= 4 &&
                                      (count % 100 < 12 || count % 100 > 14)
                                    ? `${count} przypisane wyroby`
                                    : `${count} przypisanych wyrobów`}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat)}
                                disabled={saving || !canDelete}
                                title={
                                  count > 0
                                    ? 'Zmień kategorię przypisanych wyrobów, aby usunąć tę kategorię'
                                    : availableCategories.length <= 1
                                    ? 'Musi pozostać co najmniej jedna kategoria'
                                    : `Usuń kategorię ${cat}`
                                }
                                className="inline-flex items-center gap-1 border border-white/12 px-3 py-1.5 text-xs text-[#A8A29E] hover:border-red-400/50 hover:text-red-300 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shrink-0 transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Usuń
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                ) : catalogSubTab === 'gemstones' ? (
                  <div className="space-y-5">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleAddGemstone(newGemstoneName, false);
                      }}
                      className={SECTION_CARD_CLASS}
                    >
                      <div>
                        <h3 className="text-base font-medium text-[#FAF9F6]">
                          Dodaj nowy typ kamienia
                        </h3>
                        <p className="mt-1 text-xs text-[#A8A29E]">
                          Dodane kamienie od razu pojawiają się w filtrze „Kamień szlachetny” w
                          galerii oraz przy dodawaniu i edycji wyrobów.
                        </p>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2.5">
                        <input
                          type="text"
                          value={newGemstoneName}
                          onChange={(e) => setNewGemstoneName(e.target.value)}
                          placeholder="np. Opal, Topaz, Ametyst, Akwamaryn, Granat, Turmalin, Onyks..."
                          className="h-11 flex-1 border border-white/15 bg-[#111113] px-3 text-sm text-[#FAF9F6] placeholder:text-[#7F7A70] focus:border-[#C8A97E] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex h-11 items-center justify-center gap-2 bg-[#C8A97E] px-5 text-xs font-semibold text-[#111113] transition-colors hover:bg-[#D8BC95] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          Dodaj kamień
                        </button>
                      </div>
                    </form>

                    <div className="border border-white/10 bg-[#18181B]">
                      <div className="border-b border-white/10 px-4 py-3 text-xs font-medium text-[#C7C1B5]">
                        Aktywne typy kamieni w galerii ({availableGemstones.length})
                      </div>
                      <ul className="divide-y divide-white/10">
                        {availableGemstones.map((gem) => {
                          const count = products.filter((p) => p.gemstone === gem).length;
                          const canDelete = count === 0 && availableGemstones.length > 1;
                          return (
                            <li
                              key={gem}
                              className="flex items-center justify-between gap-4 px-4 py-3"
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#FAF9F6] truncate">{gem}</p>
                                <p className="text-xs text-[#A8A29E] tabular-nums">
                                  {count === 0
                                    ? 'Brak przypisanych wyrobów'
                                    : count === 1
                                    ? '1 przypisany wyrób'
                                    : count % 10 >= 2 &&
                                      count % 10 <= 4 &&
                                      (count % 100 < 12 || count % 100 > 14)
                                    ? `${count} przypisane wyroby`
                                    : `${count} przypisanych wyrobów`}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteGemstone(gem)}
                                disabled={saving || !canDelete}
                                title={
                                  count > 0
                                    ? 'Zmień kamień w przypisanych wyrobach, aby usunąć ten typ'
                                    : availableGemstones.length <= 1
                                    ? 'Musi pozostać co najmniej jeden typ kamienia'
                                    : `Usuń kamień ${gem}`
                                }
                                className="inline-flex items-center gap-1 border border-white/12 px-3 py-1.5 text-xs text-[#A8A29E] hover:border-red-400/50 hover:text-red-300 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shrink-0 transition-colors"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                Usuń
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  </div>
                ) : catalogSubTab === 'list' ? (
                  <ul className="divide-y divide-white/10 border border-white/10 bg-[#18181B]">
                    {products.map((item) => (
                      <li
                        key={item.id}
                        className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 p-3.5"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={resolveMediaUrl(item.image)}
                            alt={item.name}
                            className="h-14 w-16 object-cover bg-[#111113] border border-white/10 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#FAF9F6] truncate">{item.name}</p>
                            <p className="text-xs text-[#A8A29E] truncate tabular-nums">
                              <span className="text-[#C8A97E] font-medium">
                                Nr kat. {getCatalogNumber(item, products.indexOf(item))}
                              </span>{' '}
                              · {item.category} · {item.metal} · {item.gemstone}
                              {getPieceImages(item).length > 1
                                ? ` · ${getPieceImages(item).length} zdjęcia`
                                : ''}
                              {item.model3dUrl ? ' · Model 3D' : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => startEditProduct(item, products.indexOf(item))}
                            className="inline-flex items-center gap-1 border border-white/15 bg-[#111113] px-3 py-1.5 text-xs text-[#FAF9F6] hover:border-[#C8A97E] transition-colors cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                            Edytuj
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(item.id)}
                            className="inline-flex items-center gap-1 border border-white/12 px-3 py-1.5 text-xs text-[#A8A29E] hover:border-red-400/50 hover:text-red-300 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Usuń
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <form onSubmit={handleSaveProduct} className="space-y-5">
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                        <label className="block text-xs font-medium text-[#D4CFC5]">
                          Zdjęcia biżuterii (do 3 ujęć — zdjęcie nr 1 jest główne) *
                        </label>
                        <span className="text-[11px] text-[#A8A29E] tabular-nums">
                          Dodano {prodImages.filter(Boolean).length} / {MAX_PRODUCT_IMAGES}
                        </span>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        {[0, 1, 2].map((slotIdx) => {
                          const src = prodImages[slotIdx];
                          const previewUrl = src
                            ? src.startsWith('data:')
                              ? src
                              : resolveMediaUrl(src)
                            : null;
                          const slotTitle =
                            slotIdx === 0
                              ? 'Zdjęcie 1 (główne) *'
                              : `Zdjęcie ${slotIdx + 1} (opcjonalne)`;
                          return (
                            <div
                              key={slotIdx}
                              className="relative flex flex-col border border-white/12 bg-[#18181B]"
                            >
                              <div className="flex items-center justify-between gap-1 border-b border-white/10 bg-[#141416] px-2.5 py-1.5">
                                <span
                                  className={`text-[11px] font-medium ${
                                    slotIdx === 0 ? 'text-[#C8A97E]' : 'text-[#C7C1B5]'
                                  }`}
                                >
                                  {slotTitle}
                                </span>
                                {previewUrl && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveProductImage(slotIdx)}
                                    title="Usuń to zdjęcie"
                                    aria-label={`Usuń zdjęcie ${slotIdx + 1}`}
                                    className="p-0.5 text-[#A8A29E] hover:text-red-300 cursor-pointer"
                                  >
                                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                )}
                              </div>

                              <label className="relative flex h-32 w-full cursor-pointer flex-col items-center justify-center p-2 text-center hover:bg-[#1E1E22] transition-colors">
                                {previewUrl ? (
                                  <img
                                    src={previewUrl}
                                    alt={`Podgląd zdjęcia ${slotIdx + 1}`}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <>
                                    <ImagePlus
                                      className="h-5 w-5 text-[#C8A97E]"
                                      aria-hidden="true"
                                    />
                                    <span className="mt-1.5 text-[11px] text-[#C7C1B5]">
                                      {slotIdx === 0 ? 'Wybierz 1–3 zdjęcia' : 'Dodaj ujęcie'}
                                    </span>
                                  </>
                                )}
                                <input
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  onChange={async (e) => {
                                    await handleUploadProductImages(e.target.files, slotIdx);
                                    e.target.value = '';
                                  }}
                                  className="sr-only"
                                />
                              </label>

                              {previewUrl && slotIdx > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleMakePrimaryImage(slotIdx)}
                                  className="border-t border-white/10 bg-[#141416] py-1.5 text-[11px] font-medium text-[#C8A97E] hover:bg-[#1E1E22] cursor-pointer"
                                >
                                  Ustaw jako główne
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <p className="mt-2 text-xs text-[#A8A29E] leading-relaxed">
                        Możesz zaznaczyć od razu 3 zdjęcia naraz lub dodawać je osobno w polach
                        powyżej. Zdjęcia są automatycznie optymalizowane pod szybkie ładowanie.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className={LABEL_CLASS}>Nazwa wzoru *</label>
                        <input
                          type="text"
                          required
                          value={prodName}
                          onChange={(e) => setProdName(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Numer katalogowy *</label>
                        <input
                          type="text"
                          required
                          value={prodCatalogNumber}
                          onChange={(e) => setProdCatalogNumber(e.target.value)}
                          placeholder="np. JW-011"
                          className={`${INPUT_CLASS} tabular-nums`}
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label className="block text-xs font-medium text-[#D4CFC5]">
                            Kategoria
                          </label>
                          <button
                            type="button"
                            onClick={() => setInlineCategoryOpen((prev) => !prev)}
                            className="text-[11px] font-medium text-[#C8A97E] hover:underline cursor-pointer"
                          >
                            {inlineCategoryOpen ? 'Zamknij' : '+ Nowa kategoria'}
                          </button>
                        </div>
                        <select
                          value={prodCategory}
                          onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                          className={INPUT_CLASS}
                        >
                          {availableCategories.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        {inlineCategoryOpen && (
                          <div className="mt-2 flex gap-2">
                            <input
                              type="text"
                              value={inlineCategoryName}
                              onChange={(e) => setInlineCategoryName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddCategory(inlineCategoryName, true);
                                }
                              }}
                              placeholder="np. Kolczyki"
                              className={INPUT_COMPACT_CLASS}
                            />
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleAddCategory(inlineCategoryName, true)}
                              className="bg-[#C8A97E] px-3 text-xs font-semibold text-[#111113] hover:bg-[#D8BC95] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                            >
                              Dodaj
                            </button>
                          </div>
                        )}
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Kruszec</label>
                        <select
                          value={prodMetal}
                          onChange={(e) => setProdMetal(e.target.value as PreciousMetal)}
                          className={INPUT_CLASS}
                        >
                          {PRECIOUS_METALS.filter((m) => m !== 'Wszystkie kruszce').map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label className="block text-xs font-medium text-[#D4CFC5]">
                            Kamień szlachetny
                          </label>
                          <button
                            type="button"
                            onClick={() => setInlineGemstoneOpen((prev) => !prev)}
                            className="text-[11px] font-medium text-[#C8A97E] hover:underline cursor-pointer"
                          >
                            {inlineGemstoneOpen ? 'Zamknij' : '+ Nowy kamień'}
                          </button>
                        </div>
                        <select
                          value={prodGemstone}
                          onChange={(e) => setProdGemstone(e.target.value as GemstoneType)}
                          className={INPUT_CLASS}
                        >
                          {availableGemstones.map((g) => (
                            <option key={g} value={g}>
                              {g}
                            </option>
                          ))}
                        </select>
                        {inlineGemstoneOpen && (
                          <div className="mt-2 flex gap-2">
                            <input
                              type="text"
                              value={inlineGemstoneName}
                              onChange={(e) => setInlineGemstoneName(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  handleAddGemstone(inlineGemstoneName, true);
                                }
                              }}
                              placeholder="np. Opal, Topaz, Ametyst"
                              className={INPUT_COMPACT_CLASS}
                            />
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleAddGemstone(inlineGemstoneName, true)}
                              className="bg-[#C8A97E] px-3 text-xs font-semibold text-[#111113] hover:bg-[#D8BC95] disabled:opacity-60 whitespace-nowrap cursor-pointer"
                            >
                              Dodaj
                            </button>
                          </div>
                        )}
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Dostępność</label>
                        <select
                          value={prodAvailability}
                          onChange={(e) =>
                            setProdAvailability(e.target.value as JewelryPiece['availability'])
                          }
                          className={INPUT_CLASS}
                        >
                          <option value="Dostępny w pracowni">Dostępny w pracowni</option>
                          <option value="Pojedynczy egzemplarz">Pojedynczy egzemplarz</option>
                          <option value="Na zamówienie">Na zamówienie</option>
                        </select>
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Parametry kamienia</label>
                        <input
                          type="text"
                          value={prodSpecs}
                          onChange={(e) => setProdSpecs(e.target.value)}
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={LABEL_CLASS}>Masa</label>
                          <input
                            type="text"
                            value={prodWeight}
                            onChange={(e) => setProdWeight(e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>Realizacja</label>
                          <input
                            type="text"
                            value={prodLeadTime}
                            onChange={(e) => setProdLeadTime(e.target.value)}
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className={LABEL_CLASS}>Opis wykonania</label>
                      <textarea
                        rows={3}
                        value={prodNote}
                        onChange={(e) => setProdNote(e.target.value)}
                        className={TEXTAREA_CLASS}
                      />
                    </div>

                    <div className="border border-white/10 bg-[#18181B] p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="prod-model-3d-input"
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FAF9F6]"
                        >
                          <Box className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                          Wizualizacja 3D — wklej kod &lt;iframe&gt; (np. iJewel3D) lub link https://
                          (opcjonalnie)
                        </label>
                        {prodModel3dInput.trim() && (
                          <button
                            type="button"
                            onClick={() => {
                              setProdModel3dInput('');
                              setShow3dPreview(false);
                            }}
                            className="text-[11px] text-[#A8A29E] hover:text-[#FAF9F6] underline cursor-pointer"
                          >
                            Wyczyść pole 3D
                          </button>
                        )}
                      </div>

                      <textarea
                        id="prod-model-3d-input"
                        rows={3}
                        value={prodModel3dInput}
                        onChange={(e) => setProdModel3dInput(e.target.value)}
                        placeholder={
                          '<iframe title="model.glb" src="https://ijewel3d.com/drive/files/.../embedded?..." ...></iframe>'
                        }
                        className="w-full border border-white/15 bg-[#111113] p-3 font-mono text-xs text-[#FAF9F6] placeholder:text-[#7F7A70] focus:border-[#C8A97E] focus:outline-none"
                      />

                      {(() => {
                        const raw = prodModel3dInput.trim();
                        if (!raw) {
                          return (
                            <p className="text-[11px] text-[#A8A29E]">
                              Możesz wkleić cały kod HTML skopiowany z iJewel3D — adres modelu
                              zostanie bezpiecznie wyodrębniony i dopasowany do okna galerii.
                            </p>
                          );
                        }
                        const previewUrl = extract3dEmbedUrl(raw);
                        if (!previewUrl) {
                          return (
                            <p className="text-[11px] text-red-300">
                              Nie wykryto prawidłowego adresu https://. Upewnij się, że wklejony kod
                              zawiera atrybut src=&quot;https://...&quot;.
                            </p>
                          );
                        }
                        return (
                          <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-[11px] font-medium text-[#C8A97E]">
                                Wykryto poprawny model 3D gotowy do wyświetlenia w galerii.
                              </p>
                              <button
                                type="button"
                                onClick={() => setShow3dPreview((prev) => !prev)}
                                className="border border-white/15 bg-[#111113] px-2.5 py-1 text-[11px] font-medium text-[#FAF9F6] hover:border-[#C8A97E] cursor-pointer"
                              >
                                {show3dPreview ? 'Ukryj podgląd 3D' : 'Pokaż podgląd 3D'}
                              </button>
                            </div>
                            {show3dPreview && (
                              <div className="aspect-[16/9] w-full overflow-hidden border border-white/10 bg-[#0B0B0D]">
                                <iframe
                                  src={previewUrl}
                                  title="Podgląd modelu 3D w panelu właściciela"
                                  allow="camera; autoplay; clipboard-write; fullscreen; xr-spatial-tracking; web-share"
                                  allowFullScreen
                                  loading="lazy"
                                  className="h-full w-full border-0"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>

                    {catalogSubTab === 'add' && (
                      <label className="flex items-center gap-2.5 text-xs text-[#D4CFC5] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={sendPushOnNew}
                          onChange={(e) => setSendPushOnNew(e.target.checked)}
                          className="h-4 w-4 accent-[#C8A97E]"
                        />
                        <span>Wyślij powiadomienie push o tej nowości do subskrybentów</span>
                      </label>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          resetProductForm();
                          setCatalogSubTab('list');
                        }}
                        className="border border-white/15 bg-[#18181B] px-5 py-2.5 text-xs font-medium text-[#C7C1B5] hover:text-[#FAF9F6] cursor-pointer"
                      >
                        Anuluj
                      </button>
                      <button type="submit" disabled={saving} className={PRIMARY_BTN_CLASS}>
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        {saving
                          ? 'Zapisywanie...'
                          : catalogSubTab === 'edit'
                          ? 'Zapisz zmiany'
                          : 'Dodaj do galerii'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB 2: STRONA GŁÓWNA I USŁUGI */}
            {activeTab === 'strona-glowna' && (
              <div className="mt-6 space-y-6">
                {/* Hero Banner */}
                <div className={SECTION_CARD_CLASS}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={heroImageUpload || resolveMediaUrl(draftContent.heroContent.image)}
                        alt="Podgląd grafiki głównej"
                        className="h-14 w-14 object-contain bg-[#0A0A0B] border border-[#C8A97E]/35 shrink-0"
                      />
                      <div>
                        <h3 className="text-lg font-medium text-[#FAF9F6]">
                          Baner główny (Hero)
                        </h3>
                        <p className="text-xs text-[#A8A29E] mt-0.5">
                          Pierwsza sekcja na górze strony z głównym logo lub zdjęciem, nagłówkiem i
                          podpisami.
                        </p>
                      </div>
                    </div>
                    <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-white/15 bg-[#111113] px-3 text-xs font-medium text-[#FAF9F6] hover:border-[#C8A97E] transition-colors">
                      <ImagePlus className="h-4 w-4 text-[#C8A97E]" aria-hidden="true" />
                      <span>
                        {heroImageUpload
                          ? 'Wybrano nową grafikę / SVG'
                          : 'Wgraj logo SVG / zdjęcie Hero'}
                      </span>
                      <input
                        type="file"
                        accept="image/*,.svg,image/svg+xml"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          try {
                            setHeroImageUpload(await readImageOrLosslessSvg(f));
                          } catch (err) {
                            setErrorMsg(
                              err instanceof Error ? err.message : 'Błąd odczytu pliku graficznego.'
                            );
                          }
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <p className="text-[11px] text-[#A8A29E]">
                    Obsługiwane formaty: bezstratny wektor <strong className="text-[#FAF9F6]">.svg</strong>{' '}
                    (bez kompresji i utraty jakości) oraz obrazy JPG, PNG i WebP.
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLASS}>Nadtytuł (kicker)</label>
                      <input
                        type="text"
                        value={draftContent.heroContent.kicker}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            heroContent: { ...prev.heroContent, kicker: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Główny tytuł (H1)</label>
                      <input
                        type="text"
                        value={draftContent.heroContent.headline}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            heroContent: { ...prev.heroContent, headline: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Podtytuł / opis pod tytułem</label>
                    <textarea
                      rows={2}
                      value={draftContent.heroContent.subheadline}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          heroContent: { ...prev.heroContent, subheadline: e.target.value },
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLASS}>Podpis pod zdjęciem (lewa strona)</label>
                      <input
                        type="text"
                        value={draftContent.heroContent.captionLeft ?? ''}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            heroContent: { ...prev.heroContent, captionLeft: e.target.value },
                          }))
                        }
                        placeholder="np. Autorskie złotnictwo · Złoto 585 i Platyna 950"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Podpis pod zdjęciem (prawa strona)</label>
                      <input
                        type="text"
                        value={draftContent.heroContent.captionRight ?? ''}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            heroContent: { ...prev.heroContent, captionRight: e.target.value },
                          }))
                        }
                        placeholder="np. Warszawa Mokotów · Pawilon 7"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>

                {/* Offered Services Strip under Hero */}
                <div className={SECTION_CARD_CLASS}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <h3 className="text-lg font-medium text-[#FAF9F6]">
                        Usługi, jakie oferujemy (pasek pod Hero)
                      </h3>
                      <p className="text-xs text-[#A8A29E] mt-0.5">
                        Kafelki usług wyświetlane bezpośrednio pod banerem głównym. Możesz dowolnie
                        zmieniać treść, dodawać lub usuwać usługi.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addHomeService}
                      className={SECONDARY_BTN_CLASS}
                    >
                      <Plus className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                      Dodaj usługę
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {draftContent.homeServices.map((item, idx) => (
                      <div
                        key={idx}
                        className="border border-white/10 bg-[#111113] p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={item.index}
                            onChange={(e) => updateHomeService(idx, 'index', e.target.value)}
                            aria-label="Numer usługi"
                            className="h-9 w-14 border border-white/15 bg-[#18181B] px-2 text-center text-xs font-medium text-[#C8A97E] focus:border-[#C8A97E] focus:outline-none tabular-nums"
                          />
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => updateHomeService(idx, 'title', e.target.value)}
                            placeholder="Nazwa usługi"
                            className="h-9 flex-1 border border-white/15 bg-[#18181B] px-2.5 text-xs font-medium text-[#FAF9F6] focus:border-[#C8A97E] focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={draftContent.homeServices.length <= 1}
                            onClick={() => removeHomeService(idx)}
                            aria-label="Usuń usługę"
                            className="p-2 text-[#A8A29E] hover:text-red-300 disabled:opacity-30 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={item.description}
                          onChange={(e) => updateHomeService(idx, 'description', e.target.value)}
                          placeholder="Opis usługi..."
                          className="w-full border border-white/15 bg-[#18181B] p-2.5 text-xs text-[#D4CFC5] focus:border-[#C8A97E] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Gallery Section Header */}
                <div className={SECTION_CARD_CLASS}>
                  <div className="border-b border-white/10 pb-3">
                    <h3 className="text-lg font-medium text-[#FAF9F6]">
                      Nagłówek sekcji Galerii
                    </h3>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLASS}>Nadtytuł (kicker)</label>
                      <input
                        type="text"
                        value={draftContent.gallerySection.kicker}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            gallerySection: { ...prev.gallerySection, kicker: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Tytuł galerii</label>
                      <input
                        type="text"
                        value={draftContent.gallerySection.headline}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            gallerySection: { ...prev.gallerySection, headline: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Opis pod tytułem galerii</label>
                    <textarea
                      rows={2}
                      value={draftContent.gallerySection.description}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          gallerySection: { ...prev.gallerySection, description: e.target.value },
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </div>

                {/* 3D & Craft Process Section */}
                <div className={SECTION_CARD_CLASS}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <h3 className="text-lg font-medium text-[#FAF9F6]">
                        Sekcja procesu 3D i rzemiosła
                      </h3>
                      <p className="text-xs text-[#A8A29E] mt-0.5">
                        Sekcja pod galerią opisująca etapy tworzenia biżuterii od projektu 3D po
                        wykończenie.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={addProcessStep}
                      className={SECONDARY_BTN_CLASS}
                    >
                      <Plus className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                      Dodaj etap
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLASS}>Nadtytuł (kicker)</label>
                      <input
                        type="text"
                        value={draftContent.processSection.kicker}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            processSection: { ...prev.processSection, kicker: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Tytuł sekcji procesu</label>
                      <input
                        type="text"
                        value={draftContent.processSection.headline}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            processSection: { ...prev.processSection, headline: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Opis wprowadzający</label>
                    <textarea
                      rows={2}
                      value={draftContent.processSection.description}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          processSection: { ...prev.processSection, description: e.target.value },
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 pt-2">
                    {draftContent.processSection.steps.map((step, idx) => (
                      <div
                        key={idx}
                        className="border border-white/10 bg-[#111113] p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={step.step}
                            onChange={(e) => updateProcessStep(idx, 'step', e.target.value)}
                            aria-label="Numer etapu"
                            className="h-9 w-14 border border-white/15 bg-[#18181B] px-2 text-center text-xs font-medium text-[#C8A97E] focus:border-[#C8A97E] focus:outline-none tabular-nums"
                          />
                          <input
                            type="text"
                            value={step.title}
                            onChange={(e) => updateProcessStep(idx, 'title', e.target.value)}
                            placeholder="Nazwa etapu"
                            className="h-9 flex-1 border border-white/15 bg-[#18181B] px-2.5 text-xs font-medium text-[#FAF9F6] focus:border-[#C8A97E] focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={draftContent.processSection.steps.length <= 1}
                            onClick={() => removeProcessStep(idx)}
                            aria-label="Usuń etap"
                            className="p-2 text-[#A8A29E] hover:text-red-300 disabled:opacity-30 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={step.description}
                          onChange={(e) => updateProcessStep(idx, 'description', e.target.value)}
                          className="w-full border border-white/15 bg-[#18181B] p-2.5 text-xs text-[#D4CFC5] focus:border-[#C8A97E] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Push Section Texts */}
                <div className={SECTION_CARD_CLASS}>
                  <div className="border-b border-white/10 pb-3">
                    <h3 className="text-lg font-medium text-[#FAF9F6]">
                      Sekcja powiadomień o nowościach (na dole strony głównej)
                    </h3>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLASS}>Nadtytuł (kicker)</label>
                      <input
                        type="text"
                        value={draftContent.pushSection.kicker}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            pushSection: { ...prev.pushSection, kicker: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Nagłówek</label>
                      <input
                        type="text"
                        value={draftContent.pushSection.headline}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            pushSection: { ...prev.pushSection, headline: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Opis</label>
                    <textarea
                      rows={2}
                      value={draftContent.pushSection.description}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          pushSection: { ...prev.pushSection, description: e.target.value },
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      saveSiteContent(
                        {
                          heroContent: draftContent.heroContent,
                          homeServices: draftContent.homeServices,
                          gallerySection: draftContent.gallerySection,
                          processSection: draftContent.processSection,
                          pushSection: draftContent.pushSection,
                          heroImageDataUrl: heroImageUpload || undefined,
                        },
                        'Zapisano wszystkie zmiany na stronie głównej oraz w usługach.'
                      )
                    }
                    className={PRIMARY_BTN_CLASS}
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {saving ? 'Zapisywanie...' : 'Zapisz całą stronę główną'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB: OPINIE */}
            {activeTab === 'opinie' && (
              <div className="mt-6 space-y-6">
                {/* Manual Reviews List — Right at the top */}
                <div className={SECTION_CARD_CLASS}>
                  <div className="border-b border-white/10 pb-3 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-medium text-[#FAF9F6]">
                        Opinie klientów ({draftContent.reviewsSection.reviews.length})
                      </h3>
                      <p className="mt-1 text-xs text-[#A39D92]">
                        Dodawaj, edytuj lub usuwaj wybrane opinie klientów (np. z Google Maps).
                        Wszystko działa w 100% za darmo i bez żadnych limitów.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftContent((prev) => ({
                          ...prev,
                          reviewsSection: {
                            ...prev.reviewsSection,
                            reviews: [
                              {
                                id: `rev-${Date.now()}`,
                                author: '',
                                rating: 5,
                                dateLabel: '',
                                text: '',
                                source: 'Opinia z Google Maps',
                              },
                              ...prev.reviewsSection.reviews,
                            ],
                          },
                        }))
                      }
                      className={PRIMARY_BTN_CLASS}
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Dodaj opinię ręcznie</span>
                    </button>
                  </div>

                  {draftContent.reviewsSection.reviews.length === 0 ? (
                    <p className="text-xs text-[#C7C1B5] border border-dashed border-white/15 p-5 leading-relaxed">
                      Nie dodałeś jeszcze żadnej opinii. Kliknij złoty przycisk{' '}
                      <strong className="text-[#FAF9F6]">„Dodaj opinię ręcznie”</strong> powyżej,
                      wklej treść opinii z Google Maps, a następnie kliknij{' '}
                      <strong className="text-[#FAF9F6]">„Zapisz zakładkę Opinie”</strong>.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {draftContent.reviewsSection.reviews.map((rev, idx) => (
                        <div
                          key={rev.id}
                          className="border border-white/10 bg-[#111113] p-4 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-[#C8A97E]">
                              Opinia #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftContent((prev) => ({
                                  ...prev,
                                  reviewsSection: {
                                    ...prev.reviewsSection,
                                    reviews: prev.reviewsSection.reviews.filter(
                                      (_, i) => i !== idx
                                    ),
                                  },
                                }))
                              }
                              className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Usuń</span>
                            </button>
                          </div>
                          <div className="grid gap-3 sm:grid-cols-4">
                            <div className="sm:col-span-2">
                              <label className={LABEL_CLASS}>Imię / autor opinii</label>
                              <input
                                type="text"
                                value={rev.author}
                                onChange={(e) =>
                                  setDraftContent((prev) => {
                                    const next = [...prev.reviewsSection.reviews];
                                    next[idx] = { ...next[idx], author: e.target.value };
                                    return {
                                      ...prev,
                                      reviewsSection: { ...prev.reviewsSection, reviews: next },
                                    };
                                  })
                                }
                                placeholder="np. Anna Kowalska"
                                className={INPUT_COMPACT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Ocena (1–5)</label>
                              <select
                                value={rev.rating}
                                onChange={(e) =>
                                  setDraftContent((prev) => {
                                    const next = [...prev.reviewsSection.reviews];
                                    next[idx] = {
                                      ...next[idx],
                                      rating: Number(e.target.value) || 5,
                                    };
                                    return {
                                      ...prev,
                                      reviewsSection: { ...prev.reviewsSection, reviews: next },
                                    };
                                  })
                                }
                                className={INPUT_COMPACT_CLASS}
                              >
                                {[5, 4, 3, 2, 1].map((n) => (
                                  <option key={n} value={n}>
                                    {n} / 5 ★
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Data / okres</label>
                              <input
                                type="text"
                                value={rev.dateLabel}
                                onChange={(e) =>
                                  setDraftContent((prev) => {
                                    const next = [...prev.reviewsSection.reviews];
                                    next[idx] = { ...next[idx], dateLabel: e.target.value };
                                    return {
                                      ...prev,
                                      reviewsSection: { ...prev.reviewsSection, reviews: next },
                                    };
                                  })
                                }
                                placeholder="np. 2 mies. temu"
                                className={INPUT_COMPACT_CLASS}
                              />
                            </div>
                          </div>
                          <div>
                            <label className={LABEL_CLASS}>Treść opinii</label>
                            <textarea
                              rows={3}
                              value={rev.text}
                              onChange={(e) =>
                                setDraftContent((prev) => {
                                  const next = [...prev.reviewsSection.reviews];
                                  next[idx] = { ...next[idx], text: e.target.value };
                                  return {
                                    ...prev,
                                    reviewsSection: { ...prev.reviewsSection, reviews: next },
                                  };
                                })
                              }
                              placeholder="Wklej treść opinii klienta..."
                              className={TEXTAREA_CLASS}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Rating Summary & Headers */}
                <div className={SECTION_CARD_CLASS}>
                  <h3 className="text-lg font-medium text-[#FAF9F6] border-b border-white/10 pb-3">
                    Średnia ocena i nagłówki zakładki „Opinie”
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                      <label className={LABEL_CLASS}>Średnia ocena (opcjonalnie)</label>
                      <input
                        type="text"
                        value={draftContent.reviewsSection.ratingValue ?? ''}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            reviewsSection: { ...prev.reviewsSection, ratingValue: e.target.value },
                          }))
                        }
                        placeholder="np. 4,9"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Liczba opinii (opcjonalnie)</label>
                      <input
                        type="text"
                        value={draftContent.reviewsSection.reviewsCountLabel ?? ''}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            reviewsSection: {
                              ...prev.reviewsSection,
                              reviewsCountLabel: e.target.value,
                            },
                          }))
                        }
                        placeholder="np. 151 opinii"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Link „Dodaj opinię” (opcjonalnie)</label>
                      <input
                        type="url"
                        value={draftContent.reviewsSection.writeReviewUrl ?? ''}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            reviewsSection: {
                              ...prev.reviewsSection,
                              writeReviewUrl: e.target.value,
                            },
                          }))
                        }
                        placeholder="Domyślnie link z zakładki Kontakt"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-white/10">
                    <div>
                      <label className={LABEL_CLASS}>Nadtytuł (kicker)</label>
                      <input
                        type="text"
                        value={draftContent.reviewsSection.kicker}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            reviewsSection: { ...prev.reviewsSection, kicker: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Nagłówek</label>
                      <input
                        type="text"
                        value={draftContent.reviewsSection.headline}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            reviewsSection: { ...prev.reviewsSection, headline: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Opis</label>
                    <textarea
                      rows={2}
                      value={draftContent.reviewsSection.description}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          reviewsSection: { ...prev.reviewsSection, description: e.target.value },
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      saveSiteContent(
                        { reviewsSection: draftContent.reviewsSection },
                        'Zapisano zakładkę Opinie i wszystkie dodane recenzje.'
                      )
                    }
                    className={PRIMARY_BTN_CLASS}
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {saving ? 'Zapisywanie...' : 'Zapisz zakładkę Opinie'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 3: CENNIK */}
            {activeTab === 'cennik' && (
              <div className="mt-6 space-y-6">
                <div className={SECTION_CARD_CLASS}>
                  <h3 className="text-lg font-medium text-[#FAF9F6] border-b border-white/10 pb-3">
                    Nagłówki i baner konsultacji w zakładce „Cennik”
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLASS}>Nadtytuł strony cennika</label>
                      <input
                        type="text"
                        value={draftContent.pricingSection.kicker}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            pricingSection: { ...prev.pricingSection, kicker: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Główny tytuł cennika</label>
                      <input
                        type="text"
                        value={draftContent.pricingSection.headline}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            pricingSection: { ...prev.pricingSection, headline: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Opis wprowadzający cennika</label>
                    <textarea
                      rows={2}
                      value={draftContent.pricingSection.description}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          pricingSection: { ...prev.pricingSection, description: e.target.value },
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-white/10">
                    <div>
                      <label className={LABEL_CLASS}>Nadtytuł dolnego banera konsultacji</label>
                      <input
                        type="text"
                        value={draftContent.pricingSection.consultKicker}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            pricingSection: {
                              ...prev.pricingSection,
                              consultKicker: e.target.value,
                            },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Tytuł dolnego banera konsultacji</label>
                      <input
                        type="text"
                        value={draftContent.pricingSection.consultHeadline}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            pricingSection: {
                              ...prev.pricingSection,
                              consultHeadline: e.target.value,
                            },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Opis dolnego banera konsultacji</label>
                    <textarea
                      rows={2}
                      value={draftContent.pricingSection.consultDescription}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          pricingSection: {
                            ...prev.pricingSection,
                            consultDescription: e.target.value,
                          },
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </div>

                {(
                  [{ key: 'servicePrices', title: 'Naprawy i serwis złotniczy' }] as const
                ).map((section) => (
                  <div key={section.key} className="border border-white/10 bg-[#18181B] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <h3 className="text-lg font-medium text-[#FAF9F6]">{section.title}</h3>
                      <button
                        type="button"
                        onClick={() => addPriceRow(section.key)}
                        className={SECONDARY_BTN_CLASS}
                      >
                        <Plus className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                        Dodaj pozycję
                      </button>
                    </div>

                    <div className="mt-4 space-y-4">
                      {draftContent[section.key].map((row, idx) => (
                        <div
                          key={idx}
                          className="grid gap-2.5 border-b border-white/10 pb-4 last:border-b-0 last:pb-0 sm:grid-cols-12 sm:items-center"
                        >
                          <div className="sm:col-span-4">
                            <label className="block text-[11px] text-[#A8A29E] mb-1">Usługa</label>
                            <input
                              type="text"
                              value={row.service}
                              onChange={(e) =>
                                updatePriceRow(section.key, idx, 'service', e.target.value)
                              }
                              className={INPUT_COMPACT_CLASS}
                            />
                          </div>
                          <div className="sm:col-span-4">
                            <label className="block text-[11px] text-[#A8A29E] mb-1">Opis</label>
                            <input
                              type="text"
                              value={row.details}
                              onChange={(e) =>
                                updatePriceRow(section.key, idx, 'details', e.target.value)
                              }
                              className={INPUT_COMPACT_CLASS}
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] text-[#A8A29E] mb-1">Cena</label>
                            <input
                              type="text"
                              value={row.price}
                              onChange={(e) =>
                                updatePriceRow(section.key, idx, 'price', e.target.value)
                              }
                              className={`${INPUT_COMPACT_CLASS} font-medium text-[#C8A97E] tabular-nums`}
                            />
                          </div>
                          <div className="sm:col-span-1">
                            <label className="block text-[11px] text-[#A8A29E] mb-1">Czas</label>
                            <input
                              type="text"
                              value={row.turnaround}
                              onChange={(e) =>
                                updatePriceRow(section.key, idx, 'turnaround', e.target.value)
                              }
                              className={`${INPUT_COMPACT_CLASS} px-2 tabular-nums`}
                            />
                          </div>
                          <div className="sm:col-span-1 flex sm:justify-end sm:pt-4">
                            <button
                              type="button"
                              onClick={() => removePriceRow(section.key, idx)}
                              aria-label="Usuń pozycję"
                              className="p-2 text-[#A8A29E] hover:text-red-300 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      saveSiteContent(
                        {
                          pricingSection: draftContent.pricingSection,
                          servicePrices: draftContent.servicePrices,
                          bespokePrices: [],
                        },
                        'Zapisano nowy cennik oraz opisy sekcji Cennik.'
                      )
                    }
                    className={PRIMARY_BTN_CLASS}
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {saving ? 'Zapisywanie...' : 'Zapisz cały cennik'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: O PRACOWNI */}
            {activeTab === 'o-pracowni' && (
              <div className="mt-6 space-y-6">
                <div className={SECTION_CARD_CLASS}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                    <h3 className="text-lg font-medium text-[#FAF9F6]">
                      Wstęp i zdjęcie warsztatu
                    </h3>
                    <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-white/15 bg-[#111113] px-3 text-xs font-medium text-[#FAF9F6] hover:border-[#C8A97E] transition-colors">
                      <ImagePlus className="h-4 w-4 text-[#C8A97E]" aria-hidden="true" />
                      <span>
                        {aboutImageUpload ? 'Wybrano nowe zdjęcie' : 'Zmień zdjęcie warsztatu'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (f) setAboutImageUpload(await compressImageFile(f));
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLASS}>Nadtytuł (kicker)</label>
                      <input
                        type="text"
                        value={draftContent.aboutContent.kicker}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            aboutContent: { ...prev.aboutContent, kicker: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Nagłówek „O pracowni”</label>
                      <input
                        type="text"
                        value={draftContent.aboutContent.headline}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            aboutContent: { ...prev.aboutContent, headline: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Akapit główny</label>
                    <textarea
                      rows={3}
                      value={draftContent.aboutContent.leadParagraph}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          aboutContent: { ...prev.aboutContent, leadParagraph: e.target.value },
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Akapit uzupełniający</label>
                    <textarea
                      rows={2}
                      value={draftContent.aboutContent.secondaryParagraph}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          aboutContent: {
                            ...prev.aboutContent,
                            secondaryParagraph: e.target.value,
                          },
                        }))
                      }
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  {/* Pillars */}
                  <div className="pt-3 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#FAF9F6]">
                        Zakres prac / filary pracowni ({draftContent.aboutContent.pillars.length})
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftContent((prev) => ({
                            ...prev,
                            aboutContent: {
                              ...prev.aboutContent,
                              pillars: [
                                ...prev.aboutContent.pillars,
                                { title: 'Nowy obszar usług', description: 'Opis obszaru prac.' },
                              ],
                            },
                          }))
                        }
                        className={SECONDARY_BTN_CLASS}
                      >
                        <Plus className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                        Dodaj filar
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {draftContent.aboutContent.pillars.map((pillar, idx) => (
                        <div
                          key={idx}
                          className="border border-white/10 bg-[#111113] p-3 space-y-2"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={pillar.title}
                              onChange={(e) =>
                                setDraftContent((prev) => {
                                  const next = [...prev.aboutContent.pillars];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  return {
                                    ...prev,
                                    aboutContent: { ...prev.aboutContent, pillars: next },
                                  };
                                })
                              }
                              className="h-9 flex-1 border border-white/15 bg-[#18181B] px-2.5 text-xs font-medium text-[#FAF9F6] focus:border-[#C8A97E] focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={draftContent.aboutContent.pillars.length <= 1}
                              onClick={() =>
                                setDraftContent((prev) => ({
                                  ...prev,
                                  aboutContent: {
                                    ...prev.aboutContent,
                                    pillars: prev.aboutContent.pillars.filter((_, i) => i !== idx),
                                  },
                                }))
                              }
                              aria-label="Usuń filar"
                              className="p-1.5 text-[#A8A29E] hover:text-red-300 disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <textarea
                            rows={2}
                            value={pillar.description}
                            onChange={(e) =>
                              setDraftContent((prev) => {
                                const next = [...prev.aboutContent.pillars];
                                next[idx] = { ...next[idx], description: e.target.value };
                                return {
                                  ...prev,
                                  aboutContent: { ...prev.aboutContent, pillars: next },
                                };
                              })
                            }
                            className="w-full border border-white/15 bg-[#18181B] p-2 text-xs text-[#D4CFC5] focus:border-[#C8A97E] focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Techniques */}
                  <div className="pt-3 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#FAF9F6]">
                        Techniki pracy ({draftContent.aboutContent.techniques.length})
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftContent((prev) => ({
                            ...prev,
                            aboutContent: {
                              ...prev.aboutContent,
                              techniques: [
                                ...prev.aboutContent.techniques,
                                {
                                  index: `${String(prev.aboutContent.techniques.length + 1).padStart(2, '0')}.`,
                                  title: 'Nowa technika złotnicza',
                                  description: 'Opis techniki wykonywanej w pracowni.',
                                },
                              ],
                            },
                          }))
                        }
                        className={SECONDARY_BTN_CLASS}
                      >
                        <Plus className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                        Dodaj technikę
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {draftContent.aboutContent.techniques.map((tech, idx) => (
                        <div
                          key={idx}
                          className="space-y-2 border border-white/10 p-3 bg-[#111113]"
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={tech.index}
                              onChange={(e) =>
                                setDraftContent((prev) => {
                                  const next = [...prev.aboutContent.techniques];
                                  next[idx] = { ...next[idx], index: e.target.value };
                                  return {
                                    ...prev,
                                    aboutContent: { ...prev.aboutContent, techniques: next },
                                  };
                                })
                              }
                              className="h-9 w-14 border border-white/15 bg-[#18181B] px-2 text-center text-xs font-medium text-[#C8A97E] tabular-nums focus:border-[#C8A97E] focus:outline-none"
                            />
                            <input
                              type="text"
                              value={tech.title}
                              onChange={(e) =>
                                setDraftContent((prev) => {
                                  const next = [...prev.aboutContent.techniques];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  return {
                                    ...prev,
                                    aboutContent: { ...prev.aboutContent, techniques: next },
                                  };
                                })
                              }
                              className="h-9 flex-1 border border-white/15 bg-[#18181B] px-2.5 text-xs font-medium text-[#FAF9F6] focus:border-[#C8A97E] focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={draftContent.aboutContent.techniques.length <= 1}
                              onClick={() =>
                                setDraftContent((prev) => ({
                                  ...prev,
                                  aboutContent: {
                                    ...prev.aboutContent,
                                    techniques: prev.aboutContent.techniques.filter(
                                      (_, i) => i !== idx
                                    ),
                                  },
                                }))
                              }
                              aria-label="Usuń technikę"
                              className="p-1.5 text-[#A8A29E] hover:text-red-300 disabled:opacity-30 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <textarea
                            rows={3}
                            value={tech.description}
                            onChange={(e) =>
                              setDraftContent((prev) => {
                                const next = [...prev.aboutContent.techniques];
                                next[idx] = { ...next[idx], description: e.target.value };
                                return {
                                  ...prev,
                                  aboutContent: { ...prev.aboutContent, techniques: next },
                                };
                              })
                            }
                            className="w-full border border-white/15 bg-[#18181B] p-2 text-xs text-[#D4CFC5] focus:border-[#C8A97E] focus:outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* History */}
                  <div className="pt-3 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#FAF9F6]">
                        Historia pracowni (nagłówki i akapity)
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftContent((prev) => ({
                            ...prev,
                            aboutContent: {
                              ...prev.aboutContent,
                              historyParagraphs: [
                                ...prev.aboutContent.historyParagraphs,
                                'Nowy akapit historii pracowni...',
                              ],
                            },
                          }))
                        }
                        className={SECONDARY_BTN_CLASS}
                      >
                        <Plus className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                        Dodaj akapit
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className={LABEL_CLASS}>Nadtytuł historii</label>
                        <input
                          type="text"
                          value={draftContent.aboutContent.historyKicker}
                          onChange={(e) =>
                            setDraftContent((prev) => ({
                              ...prev,
                              aboutContent: {
                                ...prev.aboutContent,
                                historyKicker: e.target.value,
                              },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                      <div>
                        <label className={LABEL_CLASS}>Tytuł sekcji historii</label>
                        <input
                          type="text"
                          value={draftContent.aboutContent.historyTitle}
                          onChange={(e) =>
                            setDraftContent((prev) => ({
                              ...prev,
                              aboutContent: { ...prev.aboutContent, historyTitle: e.target.value },
                            }))
                          }
                          className={INPUT_CLASS}
                        />
                      </div>
                    </div>
                    {draftContent.aboutContent.historyParagraphs.map((para, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <textarea
                          rows={3}
                          value={para}
                          onChange={(e) =>
                            setDraftContent((prev) => {
                              const next = [...prev.aboutContent.historyParagraphs];
                              next[idx] = e.target.value;
                              return {
                                ...prev,
                                aboutContent: { ...prev.aboutContent, historyParagraphs: next },
                              };
                            })
                          }
                          className={`${TEXTAREA_COMPACT_CLASS} flex-1`}
                        />
                        <button
                          type="button"
                          disabled={draftContent.aboutContent.historyParagraphs.length <= 1}
                          onClick={() =>
                            setDraftContent((prev) => ({
                              ...prev,
                              aboutContent: {
                                ...prev.aboutContent,
                                historyParagraphs: prev.aboutContent.historyParagraphs.filter(
                                  (_, i) => i !== idx
                                ),
                              },
                            }))
                          }
                          aria-label="Usuń akapit"
                          className="p-2 text-[#A8A29E] hover:text-red-300 disabled:opacity-30 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      saveSiteContent(
                        {
                          aboutContent: draftContent.aboutContent,
                          aboutImageDataUrl: aboutImageUpload || undefined,
                        },
                        'Zapisano zmiany w zakładce „O pracowni”.'
                      )
                    }
                    className={PRIMARY_BTN_CLASS}
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {saving ? 'Zapisywanie...' : 'Zapisz zakładkę „O pracowni”'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 5: KONTAKT I DOJAZD */}
            {activeTab === 'kontakt' && (
              <div className="mt-6 space-y-6">
                {/* Logo pracowni */}
                <div className={SECTION_CARD_CLASS}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {logoImageUpload || draftContent.workshopInfo.logoUrl ? (
                        <img
                          src={
                            logoImageUpload ||
                            resolveMediaUrl(draftContent.workshopInfo.logoUrl || '')
                          }
                          alt="Podgląd logo pracowni"
                          className="h-16 w-16 object-cover bg-[#0B0B0D] border border-[#C8A97E]/35 shrink-0"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center border border-dashed border-white/15 bg-[#111113] text-[10px] text-[#A8A29E] shrink-0">
                          Brak logo
                        </div>
                      )}
                      <div>
                        <h3 className="text-base font-medium text-[#FAF9F6]">
                          Logo pracowni (nagłówek i stopka)
                        </h3>
                        <p className="text-xs text-[#A8A29E] mt-0.5">
                          Wyświetlane w górnym pasku nawigacji oraz w stopce strony.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex h-9 cursor-pointer items-center gap-2 border border-white/15 bg-[#111113] px-3 text-xs font-medium text-[#FAF9F6] hover:border-[#C8A97E] transition-colors">
                        <ImagePlus className="h-4 w-4 text-[#C8A97E]" aria-hidden="true" />
                        <span>
                          {logoImageUpload ? 'Wybrano nowe logo / SVG' : 'Wgraj logo SVG / obraz'}
                        </span>
                        <input
                          type="file"
                          accept="image/*,.svg,image/svg+xml"
                          onChange={async (e) => {
                            const f = e.target.files?.[0];
                            if (!f) return;
                            try {
                              setLogoImageUpload(await readImageOrLosslessSvg(f));
                            } catch (err) {
                              setErrorMsg(
                                err instanceof Error ? err.message : 'Błąd odczytu pliku logo.'
                              );
                            }
                          }}
                          className="sr-only"
                        />
                      </label>
                      {(logoImageUpload || draftContent.workshopInfo.logoUrl) && (
                        <button
                          type="button"
                          onClick={() => {
                            setLogoImageUpload(null);
                            setDraftContent((prev) => ({
                              ...prev,
                              workshopInfo: { ...prev.workshopInfo, logoUrl: '' },
                            }));
                          }}
                          className="inline-flex h-9 items-center gap-1 border border-white/12 px-3 text-xs text-[#A8A29E] hover:border-red-400/50 hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Ukryj logo
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className={SECTION_CARD_CLASS}>
                  <h3 className="text-lg font-medium text-[#FAF9F6] border-b border-white/10 pb-3">
                    Dane pracowni, stopka, media społecznościowe i Google Maps
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className={LABEL_CLASS}>Krótka nazwa w nagłówku</label>
                      <input
                        type="text"
                        value={draftContent.workshopInfo.brandName}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: { ...prev.workshopInfo, brandName: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Pełna nazwa pracowni</label>
                      <input
                        type="text"
                        value={draftContent.workshopInfo.fullTitle}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: { ...prev.workshopInfo, fullTitle: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Numer telefonu (przycisk Zadzwoń)</label>
                      <input
                        type="text"
                        value={draftContent.workshopInfo.phoneDisplay}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: { ...prev.workshopInfo, phoneDisplay: e.target.value },
                          }))
                        }
                        className={`${INPUT_CLASS} tabular-nums`}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Ulica i pawilon</label>
                      <input
                        type="text"
                        value={draftContent.workshopInfo.streetAddress}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: { ...prev.workshopInfo, streetAddress: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Kod pocztowy i miasto</label>
                      <input
                        type="text"
                        value={draftContent.workshopInfo.postalCity}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: { ...prev.workshopInfo, postalCity: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Punkt orientacyjny (np. Bazarek Wołoska)</label>
                      <input
                        type="text"
                        value={draftContent.workshopInfo.landmark}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: { ...prev.workshopInfo, landmark: e.target.value },
                          }))
                        }
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className={LABEL_CLASS}>Opis w stopce (hasło pod nazwą pracowni)</label>
                      <input
                        type="text"
                        value={draftContent.workshopInfo.footerTagline ?? ''}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: { ...prev.workshopInfo, footerTagline: e.target.value },
                          }))
                        }
                        placeholder="np. Mokotów · Złotnictwo, modelowanie 3D i druk 3D biżuterii"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Link do wizytówki Google Maps</label>
                      <input
                        type="url"
                        value={draftContent.workshopInfo.mapsShortUrl}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: { ...prev.workshopInfo, mapsShortUrl: e.target.value },
                          }))
                        }
                        className={INPUT_COMPACT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Punkt docelowy w nawigacji Google Maps</label>
                      <input
                        type="text"
                        value={draftContent.workshopInfo.mapsDestinationQuery}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: {
                              ...prev.workshopInfo,
                              mapsDestinationQuery: e.target.value,
                            },
                          }))
                        }
                        className={INPUT_COMPACT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Link do profilu Facebook (opcjonalnie)</label>
                      <input
                        type="url"
                        value={draftContent.workshopInfo.facebookUrl ?? ''}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: {
                              ...prev.workshopInfo,
                              facebookUrl: e.target.value,
                            },
                          }))
                        }
                        placeholder="https://www.facebook.com/twoja-pracownia"
                        className={INPUT_COMPACT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Link do profilu Instagram (opcjonalnie)</label>
                      <input
                        type="url"
                        value={draftContent.workshopInfo.instagramUrl ?? ''}
                        onChange={(e) =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: {
                              ...prev.workshopInfo,
                              instagramUrl: e.target.value,
                            },
                          }))
                        }
                        placeholder="https://www.instagram.com/twoja-pracownia"
                        className={INPUT_COMPACT_CLASS}
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-[#A8A29E]">
                    Wklej pełne adresy profili Facebook i Instagram, aby przyciski w stopce i sekcji
                    Kontakt kierowały bezpośrednio na Twoje konta. Pozostawienie pola pustego ukryje
                    dany przycisk.
                  </p>

                  <div>
                    <label className={LABEL_CLASS}>
                      Wskazówka dojazdu komunikacją miejską (zakładka Dojazd)
                    </label>
                    <textarea
                      rows={2}
                      value={draftContent.workshopInfo.directionsTransitNote ?? ''}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          workshopInfo: {
                            ...prev.workshopInfo,
                            directionsTransitNote: e.target.value,
                          },
                        }))
                      }
                      className={TEXTAREA_COMPACT_CLASS}
                    />
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>
                      Informacja o potwierdzaniu wizyt / godzinach otwarcia
                    </label>
                    <textarea
                      rows={2}
                      value={draftContent.workshopInfo.hoursNote}
                      onChange={(e) =>
                        setDraftContent((prev) => ({
                          ...prev,
                          workshopInfo: { ...prev.workshopInfo, hoursNote: e.target.value },
                        }))
                      }
                      className={TEXTAREA_COMPACT_CLASS}
                    />
                  </div>

                  <div className="pt-3 border-t border-white/10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#FAF9F6]">Godziny przyjęć</p>
                      <button
                        type="button"
                        onClick={() =>
                          setDraftContent((prev) => ({
                            ...prev,
                            workshopInfo: {
                              ...prev.workshopInfo,
                              typicalHours: [
                                ...prev.workshopInfo.typicalHours,
                                { days: 'Nowy dzień', hours: '10:00 – 17:00' },
                              ],
                            },
                          }))
                        }
                        className={SECONDARY_BTN_CLASS}
                      >
                        <Plus className="h-3.5 w-3.5 text-[#C8A97E]" aria-hidden="true" />
                        Dodaj wiersz
                      </button>
                    </div>
                    <div className="space-y-2">
                      {draftContent.workshopInfo.typicalHours.map((row, idx) => (
                        <div key={idx} className="flex items-center gap-2.5">
                          <input
                            type="text"
                            value={row.days}
                            onChange={(e) =>
                              setDraftContent((prev) => {
                                const next = [...prev.workshopInfo.typicalHours];
                                next[idx] = { ...next[idx], days: e.target.value };
                                return {
                                  ...prev,
                                  workshopInfo: { ...prev.workshopInfo, typicalHours: next },
                                };
                              })
                            }
                            className={`${INPUT_COMPACT_CLASS} flex-1`}
                          />
                          <input
                            type="text"
                            value={row.hours}
                            onChange={(e) =>
                              setDraftContent((prev) => {
                                const next = [...prev.workshopInfo.typicalHours];
                                next[idx] = { ...next[idx], hours: e.target.value };
                                return {
                                  ...prev,
                                  workshopInfo: { ...prev.workshopInfo, typicalHours: next },
                                };
                              })
                            }
                            className={`${INPUT_COMPACT_CLASS} flex-1 tabular-nums`}
                          />
                          <button
                            type="button"
                            disabled={draftContent.workshopInfo.typicalHours.length <= 1}
                            onClick={() =>
                              setDraftContent((prev) => ({
                                ...prev,
                                workshopInfo: {
                                  ...prev.workshopInfo,
                                  typicalHours: prev.workshopInfo.typicalHours.filter(
                                    (_, i) => i !== idx
                                  ),
                                },
                              }))
                            }
                            aria-label="Usuń wiersz godzin"
                            className="p-2 text-[#A8A29E] hover:text-red-300 disabled:opacity-30 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      saveSiteContent(
                        {
                          workshopInfo: draftContent.workshopInfo,
                          logoImageDataUrl: logoImageUpload || undefined,
                        },
                        'Zapisano logo, dane kontaktowe, linki social media i adres pracowni.'
                      )
                    }
                    className={PRIMARY_BTN_CLASS}
                  >
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    {saving ? 'Zapisywanie...' : 'Zapisz dane kontaktowe'}
                  </button>
                </div>
              </div>
            )}

            {/* TAB 6: POWIADOMIENIA PUSH */}
            {activeTab === 'zapytania' && (
              <div className="mt-6 space-y-8">
                <form onSubmit={handleBroadcastPush} className={SECTION_CARD_CLASS}>
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                    <Bell className="h-4 w-4 text-[#C8A97E]" aria-hidden="true" />
                    <h3 className="text-lg font-medium text-[#FAF9F6]">
                      Wyślij powiadomienie push o nowości
                    </h3>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className={LABEL_CLASS}>Tytuł powiadomienia</label>
                      <input
                        type="text"
                        value={pushTitle}
                        onChange={(e) => setPushTitle(e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>Kategoria</label>
                      <select
                        value={pushCategory}
                        onChange={(e) => setPushCategory(e.target.value)}
                        className={INPUT_CLASS}
                      >
                        {availableCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                        <option value="Kamienie kolekcjonerskie">Kamienie kolekcjonerskie</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Treść komunikatu</label>
                    <textarea
                      rows={2}
                      value={pushMessage}
                      onChange={(e) => setPushMessage(e.target.value)}
                      placeholder="np. Do pracowni dotarły naturalne szafiry cejlońskie — zapraszamy na przymiarkę lub kontakt."
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" disabled={saving} className={PRIMARY_BTN_CLASS}>
                      <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                      Wyślij powiadomienie push
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
