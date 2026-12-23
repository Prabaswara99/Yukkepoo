import type { KepooAccessory, KepooCostume, KepooHandItem, KepooShape, KepooVariant } from "./KurzgesagtAssets";

export type KepooCastPreset = {
  variant: KepooVariant;
  bodyShape: KepooShape;
  costume: KepooCostume;
  accessory?: KepooAccessory;
  handItem?: KepooHandItem;
  showCrest?: boolean;
};

/**
 * Character Bible v7: pemeran tetap Warga Kepoo & Host Si Kepoo agar penonton mengenali tokoh lintas episode.
 */
export const KEPOO_CAST_V7: Record<string, KepooCastPreset> = {
  hostDetective: {
    variant: "kepoo",
    bodyShape: "round",
    costume: "detective",
    handItem: "magnifyingGlass",
    showCrest: true,
  },
  hostScientist: {
    variant: "kepoo",
    bodyShape: "round",
    costume: "scientist",
    showCrest: true,
  },
  hostMerchant: {
    variant: "kepoo",
    bodyShape: "round",
    costume: "merchant",
    showCrest: true,
  },
  hostChef: {
    variant: "kepoo",
    bodyShape: "round",
    costume: "chef",
    showCrest: true,
  },
  diverMint: {
    variant: "mint",
    bodyShape: "chubby",
    costume: "diver",
    handItem: "rubberDuck",
    showCrest: false,
  },
  bocilGold: {
    variant: "gold",
    bodyShape: "mini",
    costume: "none",
    accessory: "tuft",
    showCrest: false,
  },
  profViolet: {
    variant: "violet",
    bodyShape: "tall",
    costume: "scientist",
    accessory: "glassesRound",
    handItem: "magnifyingGlass",
    showCrest: false,
  },
  wargaCyan: {
    variant: "cyan",
    bodyShape: "mini",
    costume: "none",
    accessory: "headband",
    showCrest: false,
  },
  kokiBean: {
    variant: "gold",
    bodyShape: "bean",
    costume: "chef",
    accessory: "mustache",
    showCrest: false,
  },
};
