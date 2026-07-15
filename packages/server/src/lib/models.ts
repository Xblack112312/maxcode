import { mistral } from "@ai-sdk/mistral";
import {
  findSupportedChatModel,
  type SupportedChatModel,
  type SupportedChatModelId,
  type SupportedProvider,
} from "@maxcode/shared";
import type { LanguageModel, LanguageModelCallOptions } from "ai";

type MistralModelId = Extract<
  SupportedChatModel,
  { provider: "mistral" }
>["id"];

type ReasoningEffort = NonNullable<LanguageModelCallOptions["reasoning"]>;

export type ResolvedModel = {
  model: LanguageModel;
  provider: SupportedProvider;
  modelId: SupportedChatModelId;
  reasoning?: ReasoningEffort;
};

const MISTRAL_REASONING: Partial<Record<MistralModelId, ReasoningEffort>> = {
  "mistral-medium-3.5": "high",
};

function assertUnsupportedProvider(provider: never): never {
  throw new Error(`Unsupported provider: ${provider}`);
}

function resolveMistralModel(modelId: MistralModelId): ResolvedModel {
  return {
    model: mistral(modelId),
    provider: "mistral",
    modelId,
    reasoning: MISTRAL_REASONING[modelId],
  };
}

function resolveSupportedChatModel(model: SupportedChatModel): ResolvedModel {
  const provider = model.provider;

  switch (provider) {
    case "mistral":
      return resolveMistralModel(model.id);

    default:
      return assertUnsupportedProvider(provider);
  }
}

export function isSupportedChatModel(
  modelId: string,
): modelId is SupportedChatModelId {
  return findSupportedChatModel(modelId) != null;
}

export function resolveChatModel(modelId: string): ResolvedModel {
  const model = findSupportedChatModel(modelId);

  if (!model) {
    throw new Error(`Unsupported model: ${modelId}`);
  }

  return resolveSupportedChatModel(model);
}
