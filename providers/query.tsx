"use client";

import {
  isServer,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
//서버에서 prefetch한 React Query 캐시를 스트리밍으로 hydration
//Server Component + React Query를 제대로 쓰고 싶을 때 쓰는 실험 패키지
import { ReactQueryStreamedHydration } from "@tanstack/react-query-next-experimental";

const makeQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // 클라이언트의 즉시 다시 요청에 대응하도록, 기본 캐싱 시간(min)을 지정
        staleTime: 60 * 1000,
      },
    },
  });
};

// 서버는 요청마다 QueryClient만들어지는데 서버도 그러면 요청때 새로 만들자나요 이전께 그럼 유지대나? 아님 없어 그런데 의도적으로 없어짐 그리고 새로 만들어짐
// 브라우저는 QueryClient하나를 계속 재사용한대 그래서 browserQueryClient만들면 이거 하나만 싱글톤으로 가져간다가 바로 이해됨
// | 환경   | QueryClient 수명 |
// | ---- | -------------- |
// | 서버   | 요청 1회          |
// | 브라우저 | 앱 전체           |

// 검색에서 neo
// 딴데 아무튼 다른데에서 또 어떤캐시 저장

// browserQueryClient
//  ├─ ['search', 'neo'] → 결과 A
//  ├─ ['search', 'react']→ 결과 B
//  ├─ ['posts', 1]       → 결과 C

// 전역 싱글톤
let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
  // 서버 환경 (RSC, SSR)
  // 요청마다 새 QueryClient 생성
  if (isServer) {
    return makeQueryClient();
  } else {
    // 브라우저 환경일때
    // "use client"
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <ReactQueryStreamedHydration>{children}</ReactQueryStreamedHydration>
      {/*
        언제 써야 하냐
        ✅ 써야 함
        - Server Component에서 prefetchQuery
        - React Query + App Router
        - 초기 로딩 깔끔하게 만들고 싶을 때
        ❌ 안 써도 됨
        - CSR 전용
        - 서버 prefetch 안 함
        - React Query를 클라에서만 씀
      */}
    </QueryClientProvider>
  );
}
