import { cn } from "@/lib/utils";

interface ProgressCardProps {
  title: string;
  percentage: number;
  subtitle: string;
  onClick: () => void;
  color?: 'blue' | 'green' | 'orange';
}

export const ProgressCard: React.FC<ProgressCardProps> = ({ 
  title, 
  percentage, 
  subtitle, 
  onClick, 
  color = 'blue' 
}) => {
  const colorClasses = {
    blue: {
      card: 'border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100',
      fill: 'bg-gradient-to-r from-blue-500 to-blue-600',
      hover: 'hover:from-blue-100 hover:to-blue-200'
    },
    green: {
      card: 'border-green-500 bg-gradient-to-br from-green-50 to-green-100',
      fill: 'bg-gradient-to-r from-green-500 to-green-600',
      hover: 'hover:from-green-100 hover:to-green-200'
    },
    orange: {
      card: 'border-orange-500 bg-gradient-to-br from-orange-50 to-orange-100',
      fill: 'bg-gradient-to-r from-orange-500 to-orange-600',
      hover: 'hover:from-orange-100 hover:to-orange-200'
    }
  };

  return (
    <div 
      className={cn(
        "flex-1 bg-white border-2 rounded-xl p-4 shadow-sm cursor-pointer transition-all duration-200 text-center",
        colorClasses[color].card,
        colorClasses[color].hover,
        "hover:shadow-md hover:-translate-y-0.5"
      )}
      onClick={onClick}
    >
      <div className="text-sm font-semibold text-gray-700 mb-2">{title}</div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{percentage}%</div>
      <div className="text-xs text-gray-600 mb-3">{subtitle}</div>
      <div className="w-full bg-gray-200 rounded-full h-1.5">
        <div 
          className={cn("h-1.5 rounded-full transition-all duration-300", colorClasses[color].fill)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}; 