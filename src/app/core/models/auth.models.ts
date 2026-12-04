/** Autenticação: login, cadastro, login com Google e aceite dos termos. */
/** `consentRequired`: o usuário ainda não aceitou a versão vigente dos termos. */
export interface AuthUserDto { id: number; name: string; email: string; consentRequired?: boolean; }
export interface AuthResponseDto { token: string; expiresAt: string; user: AuthUserDto; }
export interface LoginDto { identifier: string; password: string; }
/** Faixa etária declarada: o estudenem não guarda data de nascimento (minimização, LGPD art. 6º, III). */
export type AgeGroup = 'adulto' | 'adolescente';
/** Aceite dos Termos de Uso e da Política de Privacidade (LGPD art. 7º, I e art. 14). */
export interface ConsentDto { acceptedTerms: boolean; ageGroup: AgeGroup | null; guardianConsent: boolean; }
export interface RegisterDto { name: string; email: string; password: string; consent: ConsentDto; }
/** ID token devolvido pelo Google Identity Services; `consent` só é exigido ao criar a conta. */
export interface GoogleLoginDto { credential: string; consent?: ConsentDto; }
/** Provedores de login social; o servidor lista só os que estão configurados. */
export type SocialProvider = 'google' | 'microsoft';
export interface AuthConfigDto { providers: SocialProvider[]; googleClientId: string | null; }
