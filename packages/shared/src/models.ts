export type ModelPricing = {
  inputUsdPerMillionTokens: number;
  outputUsdPerMillionTokens: number;
};

export type SupportedProvider = "mistral";

type SupportedChatModelDefinition = {
  id: string;
  provider: SupportedProvider;
  pricing: ModelPricing;
};

export const SUPPORTED_CHAT_MODELS = [
  {
    id: "mistral-medium-3.1",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 3,
      outputUsdPerMillionTokens: 15,
    },
  },
  {
    id: "mistral-medium-3.5",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 3,
      outputUsdPerMillionTokens: 15,
    },
  },
  {
    id: "mistral-small-3.2",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 0.1,
      outputUsdPerMillionTokens: 0.3,
    },
  },
  {
    id: "mistral-small-3.1",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 0.2,
      outputUsdPerMillionTokens: 0.6,
    },
  },
  {
    id: "devstral-small-2505",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 0.1,
      outputUsdPerMillionTokens: 0.3,
    },
  },
  {
    id: "magistral-medium-2506",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 2,
      outputUsdPerMillionTokens: 5,
    },
  },
  {
    id: "magistral-small-2506",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 0.5,
      outputUsdPerMillionTokens: 1.5,
    },
  },
  {
    id: "pixtral-large-2411",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 2,
      outputUsdPerMillionTokens: 6,
    },
  },
  {
    id: "pixtral-12b-2409",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 0.15,
      outputUsdPerMillionTokens: 0.15,
    },
  },
  {
    id: "ministral-8b-latest",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 0.1,
      outputUsdPerMillionTokens: 0.1,
    },
  },
  {
    id: "ministral-3b-latest",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 0.04,
      outputUsdPerMillionTokens: 0.04,
    },
  },
  {
    id: "codestral-latest",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 0.3,
      outputUsdPerMillionTokens: 0.9,
    },
  },
  {
    id: "codestral-mamba-latest",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 0.25,
      outputUsdPerMillionTokens: 0.25,
    },
  },
  {
    id: "mistral-ocr-latest",
    provider: "mistral",
    pricing: {
      inputUsdPerMillionTokens: 1,
      outputUsdPerMillionTokens: 3,
    },
  },
] as const satisfies readonly SupportedChatModelDefinition[];

export type SupportedChatModel = (typeof SUPPORTED_CHAT_MODELS)[number];
export type SupportedChatModelId = SupportedChatModel["id"];

export function findSupportedChatModel(modelId: string) {
  return SUPPORTED_CHAT_MODELS.find((model) => model.id === modelId);
}

export const DEFAULT_CHAT_MODEL_ID: SupportedChatModelId =
  "mistral-medium-3.5";