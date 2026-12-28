import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";

import { getCourse, getCourses, getCourseStats, type CourseParams } from "./api";

export const courseQueries = {
  all: () => ["courses"] as const,
  lists: () => [...courseQueries.all(), "list"] as const,
  list: (params: CourseParams) =>
    queryOptions({
      queryKey: [...courseQueries.lists(), params],
      queryFn: ({ signal }) => getCourses(params, signal),
      placeholderData: keepPreviousData,
      staleTime: 0,
    }),
  stats: () =>
    queryOptions({
      queryKey: [...courseQueries.all(), "stats"],
      queryFn: ({ signal }) => getCourseStats(signal),
      staleTime: 0,
    }),
  /** The review dashboard owns these requests. Every decision about a course changes them. */
  reviews: () => [...courseQueries.all(), "reviews"] as const,
  detail: (id: string) =>
    queryOptions({
      queryKey: [...courseQueries.all(), "detail", id],
      queryFn: ({ signal }) => getCourse(id, signal),
    }),
};

export const useCourses = (params: CourseParams) => useQuery(courseQueries.list(params));
export const useCourseStats = () => useQuery(courseQueries.stats());
export const useCourse = (id: string) => useQuery(courseQueries.detail(id));
