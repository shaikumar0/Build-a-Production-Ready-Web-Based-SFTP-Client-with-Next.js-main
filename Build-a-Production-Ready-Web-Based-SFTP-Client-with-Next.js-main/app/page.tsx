import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { listDirectory } from "@/lib/sftp";
import { PathProvider } from "./(components)/PathContext";
import { DirectoryTree } from "./(components)/DirectoryTree";
import { FileListView } from "./(components)/FileListView";
import { Breadcrumbs } from "./(components)/Breadcrumbs";
import { UploadForm } from "./(components)/UploadForm";
import { PreviewPanel } from "./(components)/PreviewPanel";
import { Suspense } from "react";

const ROOT_PATH = "/upload";

async function prefetchInitial(queryClient: QueryClient) {
  await queryClient.prefetchQuery({
    queryKey: ["list", ROOT_PATH],
    queryFn: async () => {
      try {
        return await listDirectory(ROOT_PATH);
      } catch {
        return [];
      }
    }
  });
}

function SkeletonBox() {
  return <div className="h-10 w-full animate-pulse rounded bg-slate-800" />;
}

export default async function Page() {
  const queryClient = new QueryClient();
  await prefetchInitial(queryClient);
  const dehydratedState = dehydrate(queryClient);

  return (
    <HydrationBoundary state={dehydratedState}>
      <PathProvider initialPath={ROOT_PATH}>
        <div className="flex flex-col gap-3">
          <Breadcrumbs />
          <UploadForm />
          <div className="flex flex-col gap-3 md:flex-row">
            <Suspense fallback={<SkeletonBox />}>
              <DirectoryTree />
            </Suspense>
            <Suspense fallback={<SkeletonBox />}>
              <FileListView />
            </Suspense>
          </div>
          <PreviewPanel />
        </div>
      </PathProvider>
    </HydrationBoundary>
  );
}
