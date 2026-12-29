export interface IPermission {
  id: string
  name: string
  apiPath: string
  method: string
  module: string
  createdAt?: string
  updatedAt?: string
}

export interface IRole {
  id: string
  name: string
  description: string
  permissions: IPermission[]
  createdAt?: string
  updatedAt?: string
}

export interface IAccount {
  id: string
  email: string
  firstName: string
  lastName: string
  avatar: string
  role: IRole
  createdAt?: string
  updatedAt?: string
}

export interface IUser {
  id: string
  email: string
  password: string
  firstName: string
  lastName: string
  avatar: string | File
  role: IRole
  createdAt?: string
  updatedAt?: string
}

export interface ISetting {
  id: string
  key: string
  value: string
  description: string
  createdAt?: string
  updatedAt?: string
  createdBy?: IUser
  updatedBy?: IUser
}

export interface IDocument {
  id: string
  name: string
  description: string
  originalFilename: string
  storedFilename: string
  filePath: string
  fileSize: number
  mimeType: string
  snippet?: string | null
  processingStatus?: 'PROCESSING' | 'COMPLETED' | 'FAILED' | string | null
  deleted: boolean
  folder?: { id: string }
  storageType: string
  createdAt?: string
  updatedAt?: string
  createdBy?: IUser
  updatedBy?: IUser
}

export interface IRagSource {
  index: number
  document_id: string
  name: string | null
  snippet: string
  score: number
}

export interface IChatConversation {
  id: string
  title: string
  createdAt: string
  updatedAt: string
}

/** What the assistant is doing while it prepares an answer. */
export interface IRagStage {
  stage: 'thinking' | 'searching' | 'finding' | 'reading' | 'answering'
  query?: string
  name?: string
}

/** Token and call counts of one answer. */
export interface IChatUsage {
  input_tokens: number
  output_tokens: number
  cached_tokens: number
  llm_calls: number
  tool_calls: number
}

/** Assistant token usage over a period (admin page); rows are split by model. */
export interface IAiUsage {
  days: number
  daily: {
    feature: AiFeature
    date: string
    model: string
    /** Chat answers or document summaries, depending on the feature. */
    answers: number
    inputTokens: number
    cachedTokens: number
    outputTokens: number
    llmCalls: number
    toolCalls: number
  }[]
  questions: { date: string; questions: number }[]
  users: {
    feature: AiFeature
    userId: string
    email: string
    name: string
    model: string
    answers: number
    inputTokens: number
    cachedTokens: number
    outputTokens: number
  }[]
}

export interface IChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources: IRagSource[] | null
  status: 'done' | 'error' | 'stopped' | null
  model: string | null
  usage: IChatUsage | null
  createdAt: string
}

export interface IChatMessagePage {
  messages: IChatMessage[]
  hasMore: boolean
}

export interface IDocumentSummarize {
  id: string
  summaryText: string
  modelName: string | null
  promptVersion: string | null
}

export interface IFolder {
  id: string
  name: string
  inheritPermissions: boolean
  deleted: boolean
  parent?: { id: string }
  documents?: IDocument[]
  folders?: ISubFolder[]
  createdAt?: string
  updatedAt?: string
  createdBy?: IUser
  updatedBy?: IUser
}

export interface ISubFolder {
  id: string
  name: string
  inheritPermissions: boolean
  isDeleted: boolean
  createdAt?: string
  updatedAt?: string
  createdBy?: IUser
  updatedBy?: IUser
}

export interface IFileItem {
  folder: IFolder
  document: IDocument
  type: string
  permission: string
}

export interface IDocumentShare {
  document: IDocument
  user: IUser
  shareType: string
}

export interface IFolderShare {
  folder: IFolder
  user: IUser
  shareType: string
}

export interface IDocumentVersion {
  id: string
  name: string
  storedFilename: string
  filePath: string
  fileSize: number
  mimeType: string
  versionNumber: number
  document: IDocument
  createdAt?: string
  updatedAt?: string
}

export interface ISummaryFeedbackRes {
  id: string
  documentId: string
  isHelpful: boolean
  comment?: string
  createdAt?: string
}

export interface ISummaryFeedbackDocumentStats {
  documentId: string
  helpfulCount: number
  notHelpfulCount: number
  totalCount: number
}

export type AiProvider = 'openai' | 'ollama'
export type AiFeature = 'SUMMARIZE' | 'CHAT'

export interface IAiModel {
  id: string
  provider: AiProvider
  modelName: string
  /** Features currently using this model. */
  features: AiFeature[]
  createdAt: string
}

export interface ISummaryFeedbackModelStats {
  modelName: string
  totalCount: number
  helpfulCount: number
  notHelpfulCount: number
}
