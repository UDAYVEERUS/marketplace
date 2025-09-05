import Link from 'next/link';
import Image from 'next/image';
import { Listing } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';

interface ProductCardProps {
  listing: Listing;
}

export default function ProductCard({ listing }: ProductCardProps) {
  return (
    <Link href={`/product/${listing._id}`}>
      <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
        {/* Image */}
        <div className="relative h-48 bg-gray-200">
          {listing.images && listing.images.length > 0 ? (
            <Image
              src={listing.images[0]}
              alt={listing.title}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              No Image
            </div>
          )}
          {listing.isPremium && (
            <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-semibold">
              PREMIUM
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-2 line-clamp-2">
            {listing.title}
          </h3>
          
          <p className="text-2xl font-bold text-blue-600 mb-2">
            {formatPrice(listing.price)}
          </p>

          <p className="text-gray-600 text-sm mb-2 line-clamp-2">
            {listing.description}
          </p>

          <div className="flex justify-between items-center text-sm text-gray-500">
            <span className="bg-gray-100 px-2 py-1 rounded">
              {listing.category?.name}
            </span>
            <span>{formatDate(listing.createdAt)}</span>
          </div>

          <div className="mt-2 text-sm text-gray-600">
            📍 {listing.location}
          </div>
        </div>
      </div>
    </Link>
  );
}