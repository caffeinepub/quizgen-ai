import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface http_header {
    value: string;
    name: string;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Time = bigint;
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface QuizQuestion {
    answerIndex: bigint;
    question: string;
    choices: Array<string>;
}
export interface CompletedQuiz {
    id: string;
    userAnswers: Array<bigint>;
    title: string;
    createdAt: Time;
    user: Principal;
    score: bigint;
    totalQuestions: bigint;
    questions: Array<QuizQuestion>;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export enum MediaType {
    video = "video",
    image = "image"
}
export interface backendInterface {
    deleteQuiz(id: string): Promise<void>;
    generateQuiz(_title: string, _assetIds: Array<string>): Promise<{
        message: string;
        questions: Array<QuizQuestion>;
    }>;
    getAllQuizzes(): Promise<Array<CompletedQuiz>>;
    getMediaAssetUrls(): Promise<Array<[string, string]>>;
    getQuiz(id: string): Promise<CompletedQuiz>;
    saveCompletedQuiz(id: string, title: string, questions: Array<QuizQuestion>, userAnswers: Array<bigint>, score: bigint, totalQuestions: bigint): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    uploadMediaAsset(id: string, title: string, url: string, mediaType: MediaType, blob: ExternalBlob): Promise<string>;
}
