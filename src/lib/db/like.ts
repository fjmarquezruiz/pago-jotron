import { sql, type SQL, type SQLWrapper } from 'drizzle-orm';
import { LIKE_ESCAPE } from '@/lib/catalog/search';

/**
 * Collation de las búsquedas: no distingue mayúsculas ni acentos. Se declara en la consulta porque
 * las migraciones no la fijan en las columnas, y cada BD usa la suya por defecto: en MySQL 8 es
 * esta, pero en TiDB es `utf8mb4_bin`, con la que "pasa" no encuentra "Pasas".
 */
const SEARCH_COLLATION = 'utf8mb4_0900_ai_ci';

/**
 * `columna collate utf8mb4_0900_ai_ci like patrón escape '!'`: la condición de todos los buscadores.
 * No distingue mayúsculas ni acentos en ninguna de las dos BD. Drizzle no deja declarar el `escape`
 * en su `like()`, y no se usa la barra por defecto para no depender del `sql_mode` (ver
 * `LIKE_ESCAPE`).
 *
 * @param column - Columna o expresión de texto donde buscar.
 * @param pattern - Patrón ya escapado (`searchPattern` o `escapeLike`).
 *
 * @example
 * likeEscaped(products.name, searchPattern('pasa')!); // encuentra "Pasas de Málaga"
 */
export function likeEscaped(column: SQLWrapper, pattern: string): SQL {
    return sql`${column} collate ${sql.raw(SEARCH_COLLATION)} like ${pattern} escape ${sql.raw(`'${LIKE_ESCAPE}'`)}`;
}
