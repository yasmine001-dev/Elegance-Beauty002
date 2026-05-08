import Hero from "@/components/Hero/Hero";
import CategoryNav from "@/components/CategoryNav/CategoryNav";
import ShopCategories from "@/components/ShopCategories/ShopCategories";
import NewLaunches from "@/components/NewLaunches/NewLaunches";
import PromoBanner from "@/components/PromoBanner/PromoBanner";

export default function Home() {
  return (
    <main>
      <Hero />
      {/* <CategoryNav /> */}
      <PromoBanner />
      <ShopCategories />
      <NewLaunches />
    </main>
  );
}
