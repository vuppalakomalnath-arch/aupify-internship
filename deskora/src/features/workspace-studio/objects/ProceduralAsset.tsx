'use client';

import type { Product, ProductVariant } from '@/types/domain';

interface ProceduralAssetProps {
  product: Product;
  variant: ProductVariant;
  selected: boolean;
}

const FRAME = '#272624';
const METAL_LIGHT = '#B8BCBF';
const LEAF_GREEN = '#365C46';
const LEAF_DARK = '#264433';

/**
 * Original procedural Three.js geometry library using real-world metric units (1 unit = 1 meter).
 * Supports every DESKORA modelKey across all 30 fictional catalog products.
 */
export function ProceduralAsset({ product, variant, selected }: ProceduralAssetProps) {
  const color = variant.colorHex;
  const key = product.asset.modelKey;
  const w = product.asset.widthM;
  const d = product.asset.depthM;
  const h = product.asset.heightM;

  const highlightRing = selected ? (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
      <ringGeometry args={[Math.max(w, d) * 0.56, Math.max(w, d) * 0.62, 40]} />
      <meshBasicMaterial color="#2F5241" transparent opacity={0.85} />
    </mesh>
  ) : null;

  switch (key) {
    case 'desk-standard':
    case 'desk-compact':
    case 'desk-standing':
      return (
        <group>
          {/* Tabletop */}
          <mesh position={[0, h - 0.015, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, 0.03, d]} />
            <meshStandardMaterial color={color} roughness={0.62} metalness={0.05} />
          </mesh>
          {/* Legs */}
          {key === 'desk-standing' ? (
            <>
              <mesh position={[-w / 2 + 0.14, (h - 0.03) / 2, 0]} castShadow>
                <boxGeometry args={[0.07, h - 0.03, 0.09]} />
                <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.65} />
              </mesh>
              <mesh position={[w / 2 - 0.14, (h - 0.03) / 2, 0]} castShadow>
                <boxGeometry args={[0.07, h - 0.03, 0.09]} />
                <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.65} />
              </mesh>
              <mesh position={[-w / 2 + 0.14, 0.015, 0]} receiveShadow>
                <boxGeometry args={[0.08, 0.03, d * 0.85]} />
                <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.65} />
              </mesh>
              <mesh position={[w / 2 - 0.14, 0.015, 0]} receiveShadow>
                <boxGeometry args={[0.08, 0.03, d * 0.85]} />
                <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.65} />
              </mesh>
            </>
          ) : (
            (
              [
                [-w / 2 + 0.07, -d / 2 + 0.07],
                [w / 2 - 0.07, -d / 2 + 0.07],
                [-w / 2 + 0.07, d / 2 - 0.07],
                [w / 2 - 0.07, d / 2 - 0.07],
              ] as Array<[number, number]>
            ).map(([lx, lz], i) => (
              <mesh key={i} position={[lx, (h - 0.03) / 2, lz]} castShadow>
                <cylinderGeometry args={[0.022, 0.018, h - 0.03, 12]} />
                <meshStandardMaterial color={FRAME} roughness={0.42} metalness={0.55} />
              </mesh>
            ))
          )}
          {highlightRing}
        </group>
      );

    case 'desk-lshape':
      return (
        <group>
          <mesh position={[0, h - 0.015, -0.25]} castShadow receiveShadow>
            <boxGeometry args={[w, 0.03, 0.7]} />
            <meshStandardMaterial color={color} roughness={0.62} />
          </mesh>
          <mesh position={[-w / 2 + 0.35, h - 0.015, 0.28]} castShadow receiveShadow>
            <boxGeometry args={[0.7, 0.03, 0.56]} />
            <meshStandardMaterial color={color} roughness={0.62} />
          </mesh>
          {(
            [
              [-w / 2 + 0.08, -0.52],
              [w / 2 - 0.08, -0.52],
              [w / 2 - 0.08, 0.04],
              [-w / 2 + 0.08, 0.48],
              [-w / 2 + 0.62, 0.48],
            ] as Array<[number, number]>
          ).map(([lx, lz], i) => (
            <mesh key={i} position={[lx, (h - 0.03) / 2, lz]} castShadow>
              <boxGeometry args={[0.045, h - 0.03, 0.045]} />
              <meshStandardMaterial color={FRAME} roughness={0.45} metalness={0.6} />
            </mesh>
          ))}
          {highlightRing}
        </group>
      );

    case 'chair-task':
    case 'chair-minimal':
      return (
        <group>
          {/* Base star */}
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.28, 0.03, 5]} />
            <meshStandardMaterial color={FRAME} roughness={0.45} metalness={0.5} />
          </mesh>
          {/* Cylinder column */}
          <mesh position={[0, 0.26, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.03, 0.38, 12]} />
            <meshStandardMaterial color={FRAME} roughness={0.4} metalness={0.7} />
          </mesh>
          {/* Seat */}
          <mesh position={[0, 0.46, 0.02]} castShadow receiveShadow>
            <boxGeometry args={[w * 0.82, 0.065, d * 0.78]} />
            <meshStandardMaterial color={color} roughness={0.85} />
          </mesh>
          {/* Backrest */}
          <mesh position={[0, 0.76, -d * 0.34]} castShadow>
            <boxGeometry args={[w * 0.74, key === 'chair-task' ? 0.54 : 0.38, 0.05]} />
            <meshStandardMaterial color={color} roughness={0.8} />
          </mesh>
          {key === 'chair-task' && (
            <>
              <mesh position={[-w * 0.4, 0.62, 0.02]} castShadow>
                <boxGeometry args={[0.05, 0.03, 0.26]} />
                <meshStandardMaterial color={FRAME} roughness={0.5} />
              </mesh>
              <mesh position={[w * 0.4, 0.62, 0.02]} castShadow>
                <boxGeometry args={[0.05, 0.03, 0.26]} />
                <meshStandardMaterial color={FRAME} roughness={0.5} />
              </mesh>
            </>
          )}
          {highlightRing}
        </group>
      );

    case 'monitor-24':
    case 'monitor-27':
    case 'monitor-34-ultra': {
      const panelH = key === 'monitor-24' ? 0.31 : key === 'monitor-27' ? 0.35 : 0.35;
      const panelW = key === 'monitor-24' ? 0.54 : key === 'monitor-27' ? 0.61 : 0.81;
      return (
        <group>
          <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.016, 0.18]} />
            <meshStandardMaterial color={color} roughness={0.4} metalness={0.45} />
          </mesh>
          <mesh position={[0, 0.16, -0.04]} castShadow>
            <boxGeometry args={[0.045, 0.3, 0.035]} />
            <meshStandardMaterial color={color} roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.29, 0.01]} castShadow>
            <boxGeometry args={[panelW, panelH, 0.026]} />
            <meshStandardMaterial color={color} roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.29, 0.025]}>
            <planeGeometry args={[panelW - 0.024, panelH - 0.024]} />
            <meshStandardMaterial color="#1F2D27" roughness={0.25} emissive="#2F5241" emissiveIntensity={0.25} />
          </mesh>
          {highlightRing}
        </group>
      );
    }

    case 'monitor-arm':
      return (
        <group>
          <mesh position={[0, 0.025, 0]} castShadow>
            <boxGeometry args={[0.08, 0.05, 0.08]} />
            <meshStandardMaterial color={color} metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.018, 0.02, 0.34, 12]} />
            <meshStandardMaterial color={color} metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0.14, 0.3, 0.08]} rotation={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[0.3, 0.03, 0.04]} />
            <meshStandardMaterial color={color} metalness={0.65} roughness={0.35} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'laptop-stand':
      return (
        <group>
          <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.24, 0.016, 0.22]} />
            <meshStandardMaterial color={color} roughness={0.4} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.075, -0.02]} rotation={[0.45, 0, 0]} castShadow>
            <boxGeometry args={[0.22, 0.14, 0.014]} />
            <meshStandardMaterial color={color} roughness={0.4} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.13, 0.01]} rotation={[0.28, 0, 0]} castShadow>
            <boxGeometry args={[0.26, 0.012, 0.21]} />
            <meshStandardMaterial color={color} roughness={0.45} metalness={0.35} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'keyboard-tkl':
    case 'keyboard-full':
      return (
        <group>
          <mesh position={[0, 0.014, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, 0.022, d]} />
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.027, 0]}>
            <boxGeometry args={[w - 0.022, 0.008, d - 0.022]} />
            <meshStandardMaterial color="#D8D4CC" roughness={0.7} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'mouse-ergo':
    case 'mouse-compact':
      return (
        <group>
          <mesh position={[0, 0.018, 0]} scale={[1, 0.55, 1.55]} castShadow>
            <sphereGeometry args={[0.036, 16, 12]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'headphones-studio':
      return (
        <group>
          <mesh position={[0, 0.11, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <torusGeometry args={[0.095, 0.012, 10, 24, Math.PI]} />
            <meshStandardMaterial color={color} roughness={0.5} />
          </mesh>
          <mesh position={[-0.088, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.044, 0.044, 0.036, 16]} />
            <meshStandardMaterial color={color} roughness={0.65} />
          </mesh>
          <mesh position={[0.088, 0.06, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.044, 0.044, 0.036, 16]} />
            <meshStandardMaterial color={color} roughness={0.65} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'speakers-pair':
      return (
        <group>
          {[-0.09, 0.09].map((sx, i) => (
            <group key={i} position={[sx, 0, 0]}>
              <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.12, h, d]} />
                <meshStandardMaterial color={color} roughness={0.58} />
              </mesh>
              <mesh position={[0, h * 0.36, d / 2 + 0.002]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.038, 0.038, 0.008, 18]} />
                <meshStandardMaterial color={FRAME} roughness={0.6} />
              </mesh>
              <mesh position={[0, h * 0.74, d / 2 + 0.002]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.018, 0.018, 0.008, 16]} />
                <meshStandardMaterial color={FRAME} roughness={0.4} />
              </mesh>
            </group>
          ))}
          {highlightRing}
        </group>
      );

    case 'mic-boom':
      return (
        <group>
          <mesh position={[0, 0.025, 0]} castShadow>
            <boxGeometry args={[0.07, 0.05, 0.07]} />
            <meshStandardMaterial color={color} metalness={0.6} roughness={0.38} />
          </mesh>
          <mesh position={[0.08, 0.2, 0.05]} rotation={[0.25, 0, -0.35]} castShadow>
            <cylinderGeometry args={[0.012, 0.012, 0.38, 10]} />
            <meshStandardMaterial color={color} metalness={0.6} roughness={0.38} />
          </mesh>
          <mesh position={[0.22, 0.36, 0.14]} rotation={[Math.PI / 2, 0, -0.4]} castShadow>
            <cylinderGeometry args={[0.028, 0.028, 0.12, 16]} />
            <meshStandardMaterial color={FRAME} roughness={0.65} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'lamp-architect':
      return (
        <group>
          <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.085, 0.09, 0.024, 20]} />
            <meshStandardMaterial color={color} roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[-0.03, 0.2, 0]} rotation={[0, 0, 0.18]} castShadow>
            <cylinderGeometry args={[0.008, 0.008, 0.36, 10]} />
            <meshStandardMaterial color={color} roughness={0.45} metalness={0.45} />
          </mesh>
          <mesh position={[0.06, 0.39, 0.02]} rotation={[0, 0, -0.85]} castShadow>
            <cylinderGeometry args={[0.008, 0.008, 0.26, 10]} />
            <meshStandardMaterial color={color} roughness={0.45} metalness={0.45} />
          </mesh>
          <mesh position={[0.14, 0.44, 0.03]} rotation={[0, 0, 0.35]} castShadow>
            <coneGeometry args={[0.075, 0.1, 18]} />
            <meshStandardMaterial color={color} roughness={0.5} emissive="#F2D492" emissiveIntensity={0.28} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'lamp-lightbar':
      return (
        <group>
          <mesh position={[0, 0.018, 0]} castShadow>
            <boxGeometry args={[w, 0.024, 0.03]} />
            <meshStandardMaterial color={color} roughness={0.4} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.004, 0.008]}>
            <boxGeometry args={[w - 0.04, 0.006, 0.016]} />
            <meshStandardMaterial color="#FFF1C7" emissive="#FFE39E" emissiveIntensity={0.9} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'shelf-desktop':
      return (
        <group>
          <mesh position={[0, h - 0.012, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, 0.024, d]} />
            <meshStandardMaterial color={color} roughness={0.62} />
          </mesh>
          <mesh position={[-w / 2 + 0.04, (h - 0.02) / 2, 0]} castShadow>
            <boxGeometry args={[0.02, h - 0.02, d * 0.85]} />
            <meshStandardMaterial color={FRAME} roughness={0.45} metalness={0.5} />
          </mesh>
          <mesh position={[w / 2 - 0.04, (h - 0.02) / 2, 0]} castShadow>
            <boxGeometry args={[0.02, h - 0.02, d * 0.85]} />
            <meshStandardMaterial color={FRAME} roughness={0.45} metalness={0.5} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'pegboard':
      return (
        <group>
          <mesh position={[0, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h, 0.022]} />
            <meshStandardMaterial color={color} roughness={0.55} />
          </mesh>
          <mesh position={[-0.14, -0.1, 0.055]} castShadow>
            <boxGeometry args={[0.28, 0.02, 0.09]} />
            <meshStandardMaterial color={METAL_LIGHT} roughness={0.45} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'bookcase-floor':
      return (
        <group>
          {[-w / 2 + 0.02, w / 2 - 0.02].map((sx, i) => (
            <group key={i}>
              <mesh position={[sx, h / 2, -d / 2 + 0.02]} castShadow>
                <boxGeometry args={[0.03, h, 0.03]} />
                <meshStandardMaterial color={FRAME} roughness={0.45} metalness={0.55} />
              </mesh>
              <mesh position={[sx, h / 2, d / 2 - 0.02]} castShadow>
                <boxGeometry args={[0.03, h, 0.03]} />
                <meshStandardMaterial color={FRAME} roughness={0.45} metalness={0.55} />
              </mesh>
            </group>
          ))}
          {[0.18, 0.62, 1.06, 1.5].map((sy, i) => (
            <mesh key={i} position={[0, sy, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, 0.028, d]} />
              <meshStandardMaterial color={color} roughness={0.62} />
            </mesh>
          ))}
          {highlightRing}
        </group>
      );

    case 'desk-mat':
      return (
        <group>
          <mesh position={[0, 0.002, 0]} receiveShadow>
            <boxGeometry args={[w, 0.004, d]} />
            <meshStandardMaterial color={color} roughness={0.95} />
          </mesh>
          <mesh position={[w / 2 - 0.08, 0.05, -d / 2 + 0.08]} castShadow>
            <cylinderGeometry args={[0.036, 0.034, 0.095, 16]} />
            <meshStandardMaterial color={FRAME} roughness={0.55} />
          </mesh>
          {highlightRing}
        </group>
      );

    case 'plant-potted':
    case 'plant-trailing':
      return (
        <group>
          <mesh position={[0, 0.075, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.072, 0.056, 0.15, 18]} />
            <meshStandardMaterial color={color} roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.152, 0]}>
            <cylinderGeometry args={[0.066, 0.066, 0.01, 16]} />
            <meshStandardMaterial color="#3A2D21" roughness={0.95} />
          </mesh>
          {(
            [
              [0, 0.23, 0, 0.07],
              [-0.045, 0.21, 0.03, 0.052],
              [0.05, 0.22, -0.02, 0.05],
              [0.01, 0.27, -0.03, 0.045],
            ] as Array<[number, number, number, number]>
          ).map(([lx, ly, lz, r], idx) => (
            <mesh key={idx} position={[lx, ly, lz]} castShadow>
              <dodecahedronGeometry args={[r, 0]} />
              <meshStandardMaterial color={idx % 2 === 0 ? LEAF_GREEN : LEAF_DARK} roughness={0.85} />
            </mesh>
          ))}
          {highlightRing}
        </group>
      );

    case 'cable-tray':
      return (
        <group>
          <mesh position={[0, 0.02, 0]} castShadow>
            <boxGeometry args={[w, 0.04, d]} />
            <meshStandardMaterial color={color} roughness={0.5} metalness={0.5} />
          </mesh>
          {highlightRing}
        </group>
      );

    default:
      return (
        <group>
          <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[w, h, d]} />
            <meshStandardMaterial color={color} roughness={0.65} />
          </mesh>
          {highlightRing}
        </group>
      );
  }
}
