/**
 * 旅行地图组件
 * 基于 @amap/amap-jsapi-loader 加载高德地图 JS API 2.0
 * 标注点按类型着色、虚线连线、自适应视野、信息窗交互
 */
import { useEffect, useRef, useState } from 'react'
import AMapLoader from '@amap/amap-jsapi-loader'
import type { MapPoint, MapPointType } from '@/lib/api'

interface TravelMapProps {
  points: MapPoint[]
}

/** 标注点类型样式映射 */
const STOP_STYLE: Record<MapPointType, { label: string; color: string }> = {
  start: { label: '出发', color: '#14b8a6' },
  end: { label: '返程', color: '#14b8a6' },
  transport: { label: '交通', color: '#5b8cff' },
  scenic: { label: '景点', color: '#ff6b35' },
  food: { label: '餐饮', color: '#ffd166' },
  stay: { label: '住宿', color: '#8b5cf6' },
}

/** 转义 HTML 文本，防止注入 */
function escapeHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string))
}

/** 生成圆形 SVG 标注图标 data URI */
function makeDotSVG(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34">
    <defs><filter id="s"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#0d2230" flood-opacity="0.22"/></filter></defs>
    <circle cx="17" cy="17" r="13" fill="${color}" filter="url(#s)"/>
    <circle cx="17" cy="17" r="7" fill="white" opacity="0.72"/>
  </svg>`
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg)
}

export default function TravelMap({ points }: TravelMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const markersRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const polylineRef = useRef<any>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const infoWindowRef = useRef<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function init() {
      if (!containerRef.current || mapRef.current) return
      try {
        // 高德地图 JS API 2.0，使用公共测试 key（demo 用途）
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const AMap = await AMapLoader.load({
          key: '9c2f4e3f4d2f4c2a1b0e3f4d2c1a0b2f',
          version: '2.0',
          plugins: ['AMap.Scale'],
        })
        if (cancelled) return
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mapRef.current = new AMap.Map(containerRef.current, {
          zoom: 8,
          viewMode: '2D',
          resizeEnable: true,
        })
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(mapRef.current as any).addControl(new AMap.Scale())
      } catch (err) {
        console.warn('地图加载失败：', err)
        setError('地图加载失败，请检查网络')
      }
    }

    init()

    return () => {
      cancelled = true
      if (mapRef.current) {
        mapRef.current.destroy()
        mapRef.current = null
        markersRef.current = null
        polylineRef.current = null
        infoWindowRef.current = null
      }
    }
  }, [])

  // 标注点变化时重绘
  useEffect(() => {
    if (!mapRef.current || !points || points.length === 0) return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const AMap = (window as any).AMap
    if (!AMap) return

    // 清理旧标注
    if (markersRef.current) {
      markersRef.current.setMap(null)
      markersRef.current = null
    }
    if (polylineRef.current) {
      polylineRef.current.setMap(null)
      polylineRef.current = null
    }
    if (infoWindowRef.current) {
      infoWindowRef.current.close()
      infoWindowRef.current = null
    }

    // 绘制标注
    const markers = points.map((p) => {
      const type = p[3] || 'scenic'
      const style = STOP_STYLE[type] || STOP_STYLE.scenic
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const marker = new AMap.Marker({
        position: new AMap.LngLat(p[2], p[1]),
        icon: makeDotSVG(style.color),
        offset: new AMap.Pixel(-17, -17),
        label: {
          content: `<div style="padding:2px 8px;border-radius:999px;background:#fff;color:${style.color};font-size:11px;font-weight:800;box-shadow:0 4px 12px rgba(13,34,48,.14);white-space:nowrap;">${escapeHtml(p[0])}</div>`,
          offset: new AMap.Pixel(0, -28),
        },
      })
      marker.on('click', () => {
        if (infoWindowRef.current) infoWindowRef.current.close()
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        infoWindowRef.current = new AMap.InfoWindow({
          content: `<div style="min-width:180px;max-width:240px;padding:12px 14px;border-radius:12px;background:#fff;box-shadow:0 18px 36px rgba(13,34,48,.16);font-family:-apple-system,BlinkMacSystemFont,Segoe UI,PingFang SC,sans-serif;">
            <div style="font-size:14px;font-weight:900;color:#0d2230;margin-bottom:6px;">${escapeHtml(p[0])}</div>
            <div style="display:inline-block;padding:3px 8px;border-radius:999px;background:${style.color}22;color:${style.color};font-size:11px;font-weight:900;margin-bottom:8px;">${escapeHtml(style.label)}</div>
            <div style="font-size:12px;line-height:1.55;color:#54545e;">${escapeHtml(p[4] || '这趟路线的一次停靠。')}</div>
          </div>`,
          offset: new AMap.Pixel(0, -34),
        })
        infoWindowRef.current.open(mapRef.current, marker.getPosition())
      })
      return marker
    })
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    markersRef.current = new (AMap.OverlayGroup as any)(markers)
    markersRef.current.setMap(mapRef.current)

    // 绘制虚线连线
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    polylineRef.current = new (AMap.Polyline as any)({
      path: points.map((p) => new AMap.LngLat(p[2], p[1])),
      strokeColor: '#ff6b3d',
      strokeWeight: 4,
      strokeStyle: 'dashed',
      strokeDasharray: [10, 6],
      lineCap: 'round',
      lineJoin: 'round',
      strokeOpacity: 0.95,
      showDir: true,
    })
    polylineRef.current.setMap(mapRef.current)

    // 自适应视野
    mapRef.current.setFitView([...markers, polylineRef.current], false, [70, 70, 70, 70])
  }, [points])

  return (
    <div className="map-shell h-[460px] md:h-[520px]">
      <div ref={containerRef} className="absolute inset-0" />
      {error && (
        <div className="absolute inset-0 grid place-items-center bg-paper-2/80 backdrop-blur-sm">
          <div className="text-center p-6">
            <div className="text-4xl mb-2">🗺️</div>
            <div className="text-ink font-bold">{error}</div>
            <div className="text-ink-soft text-sm mt-1">可查看下方高德地图链接直接打开导航</div>
          </div>
        </div>
      )}
    </div>
  )
}
