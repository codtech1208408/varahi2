import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, MapPin, Tag, ArrowRight } from 'lucide-react';
import { Restaurant } from '../../types';
import { SmartImage } from './SmartImage';

interface RestaurantCardProps {
  restaurant: Restaurant;
}

export const RestaurantCard: React.FC<RestaurantCardProps> = ({ restaurant }) => {
  return (
    <Link
      to={`/restaurant/${restaurant.id}`}
      className="group bg-white rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-300 overflow-hidden flex flex-col"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <SmartImage
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/15 to-transparent" />

        {restaurant.offerText && (
          <div className="absolute top-3 left-3 inline-flex items-center gap-1 bg-gold-400 text-slate-950 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-sm">
            <Tag className="w-3 h-3" />
            {restaurant.offerText}
          </div>
        )}

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <div>
            <h3 className="font-bold text-base sm:text-lg leading-tight">{restaurant.name}</h3>
            <p className="text-xs text-white/85 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3" />
              {restaurant.location} • {restaurant.distance}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow">
            <Star className="w-3 h-3 fill-white" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="p-4 flex flex-col flex-1">
        <p className="text-xs font-medium text-slate-600 truncate mb-3">
          {restaurant.cuisines.join(' • ')}
        </p>

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-slate-600 font-medium">
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-brand-600" />
              {restaurant.deliveryTime}
            </span>
            <span className="text-slate-300">|</span>
            <span>
              {restaurant.deliveryFee === 0 ? (
                <span className="text-emerald-600 font-bold">Free Delivery</span>
              ) : (
                `₹${restaurant.deliveryFee} delivery`
              )}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 group-hover:translate-x-0.5 transition-transform">
            View Menu
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};
