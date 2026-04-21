interface UniformVideoCoverProps {
  guardrailNumber: number;
  title: string;
}

export default function UniformVideoCover({ guardrailNumber, title }: UniformVideoCoverProps) {
  return (
    <div className="absolute inset-0 bg-gray-100/90 backdrop-blur-md flex flex-col items-center justify-center p-6">
      {/* Title */}
      <div className="text-center px-4">
        <h3 className="text-[20px]    uppercase leading-tight tracking-tight">
          {title}
        </h3>
      </div>

      {/* TalentPerformer Logo - Bottom */}
      <div className="absolute bottom-2">
        <span className="text-sm font-bold tracking-tight ">
          <span>Talent</span>
          <span className="text-[#35d399]">Performer</span>
        </span>
      </div>
    </div>
  );
}
