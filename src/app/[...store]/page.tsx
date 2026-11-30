import { Storefront, storeMetadata } from "../../components/commerce/Storefront";

export async function generateMetadata({ params }: PageProps<"/[...store]">) {
  return storeMetadata("id", (await params).store);
}

export default async function Page({ params, searchParams }: PageProps<"/[...store]">) {
  return <Storefront locale="id" routes={(await params).store} searchParams={searchParams} />;
}
