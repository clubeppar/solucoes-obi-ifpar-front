export function ContributorCard({ name, role, image }) {
  return (
    <div className="bg-slate-800 rounded-3xl flex flex-col items-center p-8 w-full gap-4">
      <div className="w-24 h-24 rounded-full overflow-hidden border-0 border-slate-600">
        <img src={image} alt={name} />
      </div>
      <div className="text-center">
        <h3 className="text-[18px]/[28px] font-bold text-white">
          {name}
        </h3>
        <p className="mb-6.5 text-[14px]/[20-px] font-semi-bold text-[#9CA3AF]">
          {role}
        </p>
      </div>
    </div>
  );
}
