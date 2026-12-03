/** @format */

import {
  Storefront,
  storeMetadata,
} from "../../../components/commerce/Storefront";

export async function generateMetadata({
  params,
}: PageProps<"/en/[[...store]]">) {
  return storeMetadata("en", (await params).store);
}

export default async function Page({
  params,
  searchParams,
}: PageProps<"/en/[[...store]]">) {
  return (
    <Storefront
      locale="en"
      routes={(await params).store}
      searchParams={searchParams}
    />
  );
}
