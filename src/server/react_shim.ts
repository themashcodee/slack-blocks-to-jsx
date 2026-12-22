/**
 * Stands in for `react` in the server entry. A server component has no state, effects or context,
 * and React's server build does not even export them, so state keeps its first value and effects
 * never run: exactly what the first render of the browser build shows.
 */
import * as React from "react";

export const Fragment = React.Fragment;
export const Children = React.Children;
export const cloneElement = React.cloneElement;
export const createElement = React.createElement;
export const isValidElement = React.isValidElement;

export const useState = <T>(initial: T | (() => T)) => [
  typeof initial === "function" ? (initial as () => T)() : initial,
  () => {},
];
export const useReducer = <T>(_reducer: unknown, initial: T) => [initial, () => {}];
export const useRef = <T>(current: T) => ({ current });
export const useMemo = <T>(create: () => T) => create();
export const useCallback = <T>(callback: T) => callback;
export const useEffect = () => {};
export const useLayoutEffect = () => {};

export default {
  ...React,
  useState,
  useReducer,
  useRef,
  useMemo,
  useCallback,
  useEffect,
  useLayoutEffect,
};
