import type { ModerationRulesRequestMode } from '../../../api/generated/model'

type ModeInfo = { label: string; means: string }

/** Who decides about a submission, as the team reads it. In the order the choices are offered. */
export const MODES: Record<ModerationRulesRequestMode, ModeInfo> = {
  AUTO: { label: 'AI decides clear cases', means: 'Unclear ones wait for you. You can overrule every decision.' },
  SUGGEST: { label: 'AI advises', means: 'The AI gives its view on every submission. Nothing is published without you.' },
  MANUAL: { label: 'People only', means: 'Nothing is sent to an AI. Nothing is published without you.' },
}
