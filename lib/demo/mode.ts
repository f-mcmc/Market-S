/**
 * Демо-режим включается сам, когда адрес backend не задан. Стоит указать
 * NEXT_PUBLIC_API_URL — и сайт с админкой работают с настоящим сервером.
 */
export const BACKEND_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").trim().replace(/\/+$/, "");
export const DEMO_MODE = BACKEND_URL === "";

/** Код «из письма»: в демо письма не отправляются, поэтому он показан прямо в форме. */
export const DEMO_CODE = "1234";
