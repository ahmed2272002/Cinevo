import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Anton } from "next/font/google";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page Not Found",
};

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
});


export default function Error() {
  
  return (
    <>
    <section className="h-screen bg-[#151516]">
      <div className="container mx-auto">
        <div className="body h-screen pt-5 flex flex-col justify-center items-center">
          <div className=" flex flex-col justify-between items-center">
            <h2 className={`${anton.className} text-[clamp(9rem,20vw,12rem)] [-webkit-text-stroke:2px_#b91c1c] [-webkit-text-fill-color:#101014] 
          drop-shadow-[0_0_12px_rgba(185,28,28,0.25)]`}>404</h2>

          <div className="relative -mt-6 md:-mt-8 ml-16 rotate-[-12deg] z-10">
          <div className="relative bg-[#1a1a1e] border-2 border-red-700 rounded-md px-5 py-1.5 flex items-center justify-center">
          <span className="absolute -left-[7px] top-1/2 -translate-y-1/2 w-3 h-3 bg-[#1a1a1e] rounded-full border-r-2 border-red-700" />
          <span className="absolute -right-[7px] top-1/2 -translate-y-1/2 w-3 h-3 bg-[#1a1a1e] rounded-full border-l-2 border-red-700" />
          <span className={`${anton.className} text-red-700 text-xl tracking-[0.2em] border border-dashed border-red-700/70 px-2 py-0.5`}>
            Error
          </span>
        </div>
      </div>
          </div>

          <p className=" text-3xl text-white mt-8 font-bold">This Page is Not Found</p>
          <span className=" opacity-30 text-gray-300 mt-2 text-center">The Page You’re Looking  for doesn’t exist</span>
          <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row">
            <Link href={'/'}><Button className="text-white font-bold py-6 border border-red-700 rounded-md"><ArrowLeft />Back To Home</Button></Link>
            <Link href={'/movies'}><Button className="text-white font-bold py-6 border border-white rounded-md" variant="ghost">Explore Movies</Button></Link>
          </div>
        </div>
      </div>
    </section>
    </>
  )
}
