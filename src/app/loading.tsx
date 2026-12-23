export default function Loading() {
  return (
    <div className='bg-[#101014] min-h-screen pt-28 pb-10'>
      <div className='container mx-auto'>
        {/* Hero Skeleton */}
        <div className='h-[240px] w-full animate-pulse rounded-xl bg-zinc-800 sm:h-[320px]' />

        {/* Filter Skeleton */}
        <div className='mt-8 flex flex-wrap gap-3'>
          {[1,2,3,4,5,6].map((i) => (
            <div key={i} className='w-20 h-10 rounded-full bg-zinc-800 animate-pulse' />
          ))}
        </div>

        {/* Grid Skeleton */}
        <div className='grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-5 mt-8'>
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className='bg-[#222128] p-2 rounded-md'>
              <div className='w-full aspect-[1/1.5] bg-zinc-800 rounded-md animate-pulse' />
              <div className='h-4 w-3/4 bg-zinc-800 rounded mt-3 animate-pulse' />
              <div className='h-3 w-1/2 bg-zinc-800 rounded mt-2 animate-pulse' />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}