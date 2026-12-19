/**
 * Tipos do contrato HTTP da API v2 (V2-PLANO.md, seção "Contrato HTTP").
 * Datas de negócio trafegam como "YYYY-MM-DD"; timestamps como ISO 8601.
 */

export type BolsaStatus = "ATIVA" | "DEVOLVIDA" | "DOADA";

export type SituacaoPrazo =
    "SEM_MENSAGEM" | "NO_PRAZO" | "VENCE_EM_BREVE" | "VENCIDA";

export type ApiErrorCode =
    | "VALIDATION"
    | "UNAUTHORIZED"
    | "NOT_FOUND"
    | "CONFLICT"
    | "RATE_LIMIT"
    | "INTERNAL";

export interface ApiErrorBody {
    error: {
        code: ApiErrorCode | string;
        message: string;
        details?: unknown;
    };
}

export interface Usuario {
    id: string;
    nome: string;
    email: string;
}

export interface LoginInput {
    email: string;
    senha: string;
}

export interface LoginResponse {
    token: string;
    user: Usuario;
}

export interface Setor {
    id: number;
    nome: string;
}

export interface SetorComContagem extends Setor {
    /** Desativado: fica fora da escolha ao cadastrar ou mudar bolsa de setor. */
    ativo: boolean;
    bolsasAtivas: number;
}

export interface SetorInput {
    nome: string;
}

export interface Fornecedora {
    id: number;
    codigo: string;
    nome: string;
    telefone: string | null;
}

export interface FornecedoraInput {
    codigo: string;
    nome: string;
    telefone?: string | null;
}

export interface Bolsa {
    id: number;
    fornecedora: Fornecedora;
    setor: Setor;
    dataEntrada: string;
    dataMensagem: string | null;
    prazo: string | null;
    diasParaPrazo: number | null;
    situacaoPrazo: SituacaoPrazo;
    quantidadeSemCadastro: number;
    pecas: string[];
    totalPecas: number;
    observacoes: string | null;
    status: BolsaStatus;
    arquivadaEm: string | null;
    createdAt: string;
    updatedAt: string;
}

/**
 * O contrato cita `BolsaResumo` sem detalhar o shape. Assumimos o mesmo
 * shape de `Bolsa` e usamos só os campos abaixo, que são o mínimo para a
 * linha da fornecedora.
 */
export type BolsaResumo = Pick<
    Bolsa,
    | "id"
    | "dataEntrada"
    | "prazo"
    | "diasParaPrazo"
    | "situacaoPrazo"
    | "totalPecas"
    | "status"
> &
    Partial<Bolsa>;

export interface FornecedoraListItem extends Fornecedora {
    bolsaAtiva: BolsaResumo | null;
    totalArquivadas: number;
}

export interface FornecedoraDetalhe extends Fornecedora {
    bolsaAtiva: Bolsa | null;
    arquivadas: Bolsa[];
}

export interface BolsaInput {
    fornecedoraId: number;
    setorId: number;
    dataEntrada?: string;
    dataMensagem?: string | null;
    quantidadeSemCadastro: number;
    observacoes?: string | null;
    pecas: string[];
}

export type BolsaUpdateInput = Partial<BolsaInput>;

export interface BolsasFiltro {
    busca?: string;
    status?: BolsaStatus;
    situacao?: SituacaoPrazo;
    setorId?: number;
    arquivadas?: boolean;
}

export interface Dashboard {
    bolsasAtivas: number;
    pecasEmBolsasAtivas: number;
    vencidas: number;
    vencemEmBreve: number;
    semMensagem: number;
    porSetor: {
        setorId: number;
        nome: string;
        bolsas: number;
        pecas: number;
    }[];
}

export interface Prazos {
    vencidas: Bolsa[];
    venceEmBreve: Bolsa[];
    noPrazo: Bolsa[];
    semMensagem: Bolsa[];
}
