/**
 * Example component showing how to use @bnd/marketing components in Vitrine
 * 
 * Note: The components may need data props. For now, this is a basic example.
 * You'll need to provide the required data or modify components to accept props.
 */

// Import from @bnd/marketing package
import { Hero1, Hero2, Feature1, Testimonial1 } from '@bnd/marketing';

export default function BndBlocksExample() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">BND Blocks Examples</h1>
      
      <section>
        <h2 className="text-2xl font-semibold mb-4">Hero Components</h2>
        {/* 
          Note: These components may require data props.
          You'll need to pass the required data or modify the components.
        */}
        {/* <Hero1 /> */}
        {/* <Hero2 /> */}
        <p className="text-gray-600">
          Hero components are available. Uncomment and provide required data props.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Feature Components</h2>
        {/* <Feature1 /> */}
        <p className="text-gray-600">
          Feature components are available. Uncomment and provide required data props.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Testimonial Components</h2>
        {/* <Testimonial1 /> */}
        <p className="text-gray-600">
          Testimonial components are available. Uncomment and provide required data props.
        </p>
      </section>
    </div>
  );
}


