import { environment } from '../../../environments/environment';

/** Raiz da API: `/api` em produção (mesma origem, via nginx) e a porta 8080 no `ng serve`. */
export const API_URL = environment.apiUrl;
