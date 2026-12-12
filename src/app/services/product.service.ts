import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  reviewsCount: number;
  description: string;
  image: string;
  images: string[];
  colors: { name: string; hex: string }[];
  sizes: number[];
  specs: string[];
  brand?: string;
  stock?: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  isPopular?: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  readonly isLoaded = signal(false);
  readonly databaseConnected = signal(false);
  private readonly products = signal<Product[]>([
    {
      id: 'kinetic-elite-v2',
      name: 'KINETIC ELITE V2',
      category: 'Running',
      price: 245.0,
      rating: 4.9,
      reviewsCount: 128,
      description:
        'Designed for maximum energy return and precision speed. The Velocity Kinetic Elite features our proprietary Kinetic-Spring™ foam and a featherlight seamless upper for unparalleled comfort during high-intensity training.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBlhG16zAbbgdt2iynAsrWqB_eDt7qVytrAES2WZqetnpgRUV7Qb1WRQkTZ_MTTpTqpN9fC5wY1OSrlJ2znfc8tJ1ZLtaVg-WxicSsHhHsQcaQDGqVYUFoixm8cZxDnO18telmjA6MM6_iqDou27F8mwfSNSZ3PsFSEmY-I1bbKdxfUBUoLA7OidVe_CMnFxpxO3kJujwyUHpQIGOYE3ccW9Sq3wFFvNkfpyPXqKS69wWdwP3ksSmlIotDyHWdF_zZRcNZm31PzqJ4',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAXqaCf2RfLKFXs92XWzZvfduXYH-P1gwzdV3AVJmSlc3xWXCS8k-APXXy7dhcUgyygq3aHysa0o14QvtzzW9UwPb49HYymkORZmcqQPoBCOyqHwS0WOf4GClJs37w4ggzMmBNWEh4gNVE5nO_NrWHRniwY32BhD16nE2XjUdSSsrUxDegAn7cYVFMkG79uUNLcOZ1Y0BICAh5CYa-LmGLi7SYtfmknb8wfZ4wiZXZ6OXTNtZ-j2SzI5ljcTlq4QRgt-0dEsWSjY5s',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAuEth_vhYNTNxM9uIeDJGSuEpxdaoLDqjUJoEg_QRP7mS-FPKfSgAG3XHeY4IIzVGGFvpb7uvlnmUSvBY6pOejUONoOJ6hc8MuOFarmdSqFE5vbvCX3PPyyXA_td3XP0AP5cDaXKZtjz4iMxRO8HWvQp6yNHV2VzLbOzstqWMhLPg4tdYJn8W0R7lTI0PQDh5bu2rq7XFs12WXTGBNcsjvp8LVD8MPHP0yhJymMc3Zw2vEi8KJeXJRU08TGoh8aG4zv8wZMJTiUlY',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBmuobz4vRcqvmDxRRd4famporo5iVzxdQG6qKYAdNEOMsX_XVGWjwjzMigV5qFuv255eQBu7CjoHV1GfQMgeKi3R6uVA9T5VzgogwRrO0ThZDE1oEiRyT-KB76yPb03KjMjrgCH97MB3MNiI0aT7sBZKXLAI-Y2yZ0XiP5-KYq6ICh2hWovfyCuB9DtvrHQP22v0X03FHPPPB0A3KbPJ_lFj7QFyPHmdrqTt4eftV3SnOmb50jnftZ8PndzTq2FZo_Te9b2FEi61Y',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBwgzgO9vBG5ASQekdVIows0J-ELMBdoAz84ISJkbeM9cOOWu1WAqLovMXi_ReEe2BV_A87NJtT-9RJDJPVjQSMV653GtB_KMuCWQvjcJnARHEDlV-j3aw96rkjrl2ZvhX4aZh7PURtCWtjHhXPS_AiLcdMYQsPzeFVMcM6Rci0d-M7tyK0QLHSavXGeJ--VLpfHZ-7T6MqA08qqej_DvNw4lidMsxA0kjAtap2_HvXFV1UUaoztHByl5v9nLTlwAM7WndkkGXLZRs',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAVvMiUbtjh05f0RVmochlKyC3VLCpOhV43SVya4VyAUrtVBdVUsD78l8MrbTuFEt572-qiROSz650Vn_wOpIhtGUlCVh4EGsACnqwwJYmQv4fBuwe7rbv5lax-IgAzJpC7k33BmGYLFEZUVJrlT--t6HqEhHxj8gv4di8zMs-5Qs9d8QvoM_VW_z-eazwntcx_y04BKMHpUCbv8l0oBt4F33U-HGgInnOZxWUsXq4aJKcayoDLYonOUrP5B8omr_nJ8dB-IaTc2Rc',
      ],
      colors: [
        { name: 'Electric Blue', hex: '#0038dd' },
        { name: 'Matte Black', hex: '#000000' },
        { name: 'Active Red', hex: '#ba1a1a' },
        { name: 'Soft Gray', hex: '#7e7576' },
      ],
      sizes: [40, 41, 42, 43, 44, 45, 47],
      specs: [
        'Proprietary Kinetic-Spring™ foam',
        'Seamless ultra-lightweight mesh upper',
        'Carbon fiber stability plate',
        'High-traction rubber outsole',
      ],
      isNew: true,
    },
    {
      id: 'urban-glide',
      name: 'URBAN GLIDE',
      category: 'Casual',
      price: 185.0,
      rating: 4.7,
      reviewsCount: 94,
      description:
        'The ultimate city walker. Fusing technical performance elements with minimalist streetwear designs. Features premium knit and responsive cushioning.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCeqpQ3TIF1Zk34oZ304CgZjJMz_ZeGC7xb3eVUqeEZ8c9AZtWEXEvUYtMDKTzibXCGiC9aqVUXl3rkBRMgX_p_qAJMmbCJgBMIOoro_v6rYEgAsPNuf_ZiVdgI_gF_lGMbk0nlOqPdPRYrDj44uDaXdvx-8Hhq-in79xaxLaKhZ9sLAItF4c0iZDQbKb2qRassyMQhuxtXNVjepc5eiM1hF_tMtrbvO45FCNBxEuTdrk7h6y9BOwli8R4EYN-Zw9Gpi9IdV4s4i6k',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCeqpQ3TIF1Zk34oZ304CgZjJMz_ZeGC7xb3eVUqeEZ8c9AZtWEXEvUYtMDKTzibXCGiC9aqVUXl3rkBRMgX_p_qAJMmbCJgBMIOoro_v6rYEgAsPNuf_ZiVdgI_gF_lGMbk0nlOqPdPRYrDj44uDaXdvx-8Hhq-in79xaxLaKhZ9sLAItF4c0iZDQbKb2qRassyMQhuxtXNVjepc5eiM1hF_tMtrbvO45FCNBxEuTdrk7h6y9BOwli8R4EYN-Zw9Gpi9IdV4s4i6k',
      ],
      colors: [
        { name: 'Matte Black', hex: '#000000' },
        { name: 'Pristine White', hex: '#ffffff' },
      ],
      sizes: [41, 42, 43, 44, 45],
      specs: ['Breathable knit upper', 'Responsive foam sole', 'Minimalist contours'],
      isBestSeller: true,
    },
    {
      id: 'prism-stealth',
      name: 'PRISM STEALTH',
      category: 'Sneakers',
      price: 320.0,
      rating: 4.8,
      reviewsCount: 76,
      description:
        'Conceptual luxury footwear designed on a reflective pedestal of modern fashion. Integrates transparent technical mesh with robust premium leather structural highlights.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBt4KVgWw_G0yOwg_JVd2VKaf4jPZq49KDXkHHeoKBQcftj2hw4T8yp3O8EXL8N0ouHovguqsZY9T0jd5FGWB_VX6f0WGJY1xTFOrMmYNGu1A-G70CvDaMvv9d6YOte0zb1AjMCGh7wj2uiNc_q9Lbi3Ma0yiN1G1bOl01uOkU0BXylvGM0JXxpd4NpGuLW7P9fn6JkbKlFTHnd-yW-X8vqQYZeUqr1cw3DoCCba--7kds-dt8JOEkTEyPk9rfBmH64b37jIM8IZUU',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBt4KVgWw_G0yOwg_JVd2VKaf4jPZq49KDXkHHeoKBQcftj2hw4T8yp3O8EXL8N0ouHovguqsZY9T0jd5FGWB_VX6f0WGJY1xTFOrMmYNGu1A-G70CvDaMvv9d6YOte0zb1AjMCGh7wj2uiNc_q9Lbi3Ma0yiN1G1bOl01uOkU0BXylvGM0JXxpd4NpGuLW7P9fn6JkbKlFTHnd-yW-X8vqQYZeUqr1cw3DoCCba--7kds-dt8JOEkTEyPk9rfBmH64b37jIM8IZUU',
      ],
      colors: [
        { name: 'Core Onyx', hex: '#1b1b1d' },
        { name: 'Translucent Grey', hex: '#cfc4c5' },
      ],
      sizes: [42, 43, 44, 45],
      specs: [
        'Transparent mesh panels',
        'Premium leather structural overlays',
        'Shallow depth spotlight aesthetics',
      ],
      isPopular: true,
    },
    {
      id: 'zenith-pure',
      name: 'ZENITH PURE',
      category: 'Sports',
      price: 210.0,
      rating: 4.6,
      reviewsCount: 83,
      description:
        'Striking technical trainer. Features structured upper knits, chunky architectural midsoles, and neon reactive contours designed for stability and dynamic movements.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDT6lNOlyrCBd1JfSHXP6nfs0E3ZGfGmWH8DVZiws91K6tyxEbVHfTSAl-Afum8hyPcvEyum3oBYBprgiTeqo37b0EfuIN4OLHH2bv9tHMXbZZI0VJ7yzIc7s8tMRRFt4YIpiAIllbrLBnWstRAxtguCkT1swUf64yFXs-8r-D1vDKu8LSEbXoquBVevrF70ogYNqFzH3IKnCi6J2C__l4Fh1li2IsQcbkEYq58MaNnrzKVj9wv_SK-TSXmyvxGR5OQ2KSbKZsUMYw',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDT6lNOlyrCBd1JfSHXP6nfs0E3ZGfGmWH8DVZiws91K6tyxEbVHfTSAl-Afum8hyPcvEyum3oBYBprgiTeqo37b0EfuIN4OLHH2bv9tHMXbZZI0VJ7yzIc7s8tMRRFt4YIpiAIllbrLBnWstRAxtguCkT1swUf64yFXs-8r-D1vDKu8LSEbXoquBVevrF70ogYNqFzH3IKnCi6J2C__l4Fh1li2IsQcbkEYq58MaNnrzKVj9wv_SK-TSXmyvxGR5OQ2KSbKZsUMYw',
      ],
      colors: [
        { name: 'Active Red', hex: '#ba1a1a' },
        { name: 'Solar Lime', hex: '#bac3ff' },
      ],
      sizes: [40, 41, 42, 43, 44, 45],
      specs: [
        'Architectural midsole cushioning',
        'Breathable lightweight upper mesh',
        'Stabilizing heel cup',
      ],
    },
    {
      id: 'cloud-walker',
      name: 'CLOUD WALKER',
      category: 'Casual',
      price: 160.0,
      rating: 4.5,
      reviewsCount: 112,
      description:
        'Serene, minimalist comfort in motion. Pure white leather silhouette accented with electric blue detailing, conveying clean architectural lifestyle vibes.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD-F0LmlY_iXmbcZ0GiB23HyZQUN9UZqNytym2yTYNDGDMbg3K_CHrU8mvxuC8gkqpJi4xVOQtjfqUoZkzyhBdHo4bnE_LYhjbXbMXJLR3rcaUcYbb6GIXjJpKXQRTKJj14UDq0dKTctIDqH2PH7YsCElbO41nZCVZq8zBlJtqFtAKZptdszL5MQpR4fh79jMsvS56oOWrVbMV_r-Hwa5xQm5RubdEScNTVOE3jXEm1FjjOv_m17uJVdfIKRGhIUNIq-YqhJgLA7dg',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuD-F0LmlY_iXmbcZ0GiB23HyZQUN9UZqNytym2yTYNDGDMbg3K_CHrU8mvxuC8gkqpJi4xVOQtjfqUoZkzyhBdHo4bnE_LYhjbXbMXJLR3rcaUcYbb6GIXjJpKXQRTKJj14UDq0dKTctIDqH2PH7YsCElbO41nZCVZq8zBlJtqFtAKZptdszL5MQpR4fh79jMsvS56oOWrVbMV_r-Hwa5xQm5RubdEScNTVOE3jXEm1FjjOv_m17uJVdfIKRGhIUNIq-YqhJgLA7dg',
      ],
      colors: [
        { name: 'Pure White', hex: '#ffffff' },
        { name: 'Blue Accent', hex: '#0038dd' },
      ],
      sizes: [41, 42, 43, 44, 45, 46],
      specs: [
        'Premium white leather panels',
        'Breathable cushioning footbed',
        'Soft negative space aesthetics',
      ],
    },
    {
      id: 'trail-pro-x',
      name: 'TRAIL PRO X',
      category: 'Sports',
      price: 275.0,
      rating: 4.9,
      reviewsCount: 67,
      description:
        'Rugged yet extremely refined trekking trainer. Multi-layered structural details and high-traction grips ready for extreme outdoor and climbing activities.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAD97dNqyWQrAVmwZYTcyEHsEOzpBhfW6xa6QOGESj4I7_Rk8zA7oZMyRNumZ-TJhD3zkjLkBw1ddShrPGltkzz92t4aLZHmd3PtLQP5RmAZWTlXDWA295wbkVFJvjBwpOrVaYJNb-7oX-ipxx1LsJbXMDrbMsnVrlil3X4U-0bE6BF00okKZkpBCMIqEUFDd5Qrir5jUF44HShz2S-35K9JPi-sgFGAiJapluevVNWIF_AR4TmzmJeHRmjc9JI2RggA9QaQj1lAq4',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuAD97dNqyWQrAVmwZYTcyEHsEOzpBhfW6xa6QOGESj4I7_Rk8zA7oZMyRNumZ-TJhD3zkjLkBw1ddShrPGltkzz92t4aLZHmd3PtLQP5RmAZWTlXDWA295wbkVFJvjBwpOrVaYJNb-7oX-ipxx1LsJbXMDrbMsnVrlil3X4U-0bE6BF00okKZkpBCMIqEUFDd5Qrir5jUF44HShz2S-35K9JPi-sgFGAiJapluevVNWIF_AR4TmzmJeHRmjc9JI2RggA9QaQj1lAq4',
      ],
      colors: [
        { name: 'Onyx Black', hex: '#000000' },
        { name: 'Stealth Grey', hex: '#7e7576' },
      ],
      sizes: [40, 42, 43, 44, 45],
      specs: [
        'Multi-layered weather-resistant knit',
        'Rugged high-traction deep lug grips',
        'Quick-lace support setup',
      ],
    },
    {
      id: 'aeromax-elite-v2',
      name: 'AeroMax Elite V2',
      category: 'Running',
      price: 189.0,
      rating: 4.8,
      reviewsCount: 145,
      description:
        'Futuristic running performance. Features mesh ventilation grids, modular neon soles, and dynamic translucent details engineered for the high track speed.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDXuoHqxCy7efzXlaBtb2HlgxOixRJHCXBH3F47OqGzQgsGmUVPfYqjD16i8-JA5OmwTYMGVtqfIKixp-kUX7ENX_teHV6MnJRsdasrYs0AulrVmFDyZGrCIhVNfZ8tyxxTEfHQ05erHRoXlXeu2qWg2LuCC_hvM2tgMTu5h4O0GqB_dAaGdlVpihtwbo7A3UfGJhcvny28KXob62fkVDdMS1XZi3udZ5fM9wkr2lr2B38wm6cMnEMZRfMNICP62MujrHRV1ytZKfI',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDXuoHqxCy7efzXlaBtb2HlgxOixRJHCXBH3F47OqGzQgsGmUVPfYqjD16i8-JA5OmwTYMGVtqfIKixp-kUX7ENX_teHV6MnJRsdasrYs0AulrVmFDyZGrCIhVNfZ8tyxxTEfHQ05erHRoXlXeu2qWg2LuCC_hvM2tgMTu5h4O0GqB_dAaGdlVpihtwbo7A3UfGJhcvny28KXob62fkVDdMS1XZi3udZ5fM9wkr2lr2B38wm6cMnEMZRfMNICP62MujrHRV1ytZKfI',
      ],
      colors: [
        { name: 'Neon Yellow', hex: '#dee1ff' },
        { name: 'Pristine White', hex: '#ffffff' },
      ],
      sizes: [40, 41, 42, 43, 44, 45],
      specs: [
        'Futuristic neon yellow midsole',
        'Complex quick lacing loop system',
        'Mesh translucent materials',
      ],
      isNew: true,
    },
    {
      id: 'kinetic-pulse',
      name: 'Kinetic Pulse',
      category: 'Sneakers',
      price: 145.0,
      rating: 4.7,
      reviewsCount: 110,
      description:
        'High-energy sportswear. Aerodynamic streamlining and responsive foam soles engineered with high-contrast colors to reflect peak performance and urban style.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBAGq8clDZHjGJzbprUCvmBVU2mhoOh6Tra_zJ9Sy80xvDdfpXUg9xqKc7nSqU8eCPw51lLDl52HjEzXt3Lq7HowwWES1JNBF7d0oyTSq-Cgt5hQgqEfw_Np51QHQbj_ScElO2tB7xUS32CN5dWCtkPIYVQx3nfIiWKW7oy0jElSjtlsgc8rnsqtB32NjUN23Zip0P__-Hzc-6LorcFzQR1jHBu4KCJtBg3lw-cyAxxyfVydNXl6C0nsvno-Fb5mytAgxazfqUPkCE',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuBAGq8clDZHjGJzbprUCvmBVU2mhoOh6Tra_zJ9Sy80xvDdfpXUg9xqKc7nSqU8eCPw51lLDl52HjEzXt3Lq7HowwWES1JNBF7d0oyTSq-Cgt5hQgqEfw_Np51QHQbj_ScElO2tB7xUS32CN5dWCtkPIYVQx3nfIiWKW7oy0jElSjtlsgc8rnsqtB32NjUN23Zip0P__-Hzc-6LorcFzQR1jHBu4KCJtBg3lw-cyAxxyfVydNXl6C0nsvno-Fb5mytAgxazfqUPkCE',
      ],
      colors: [
        { name: 'Vibrant Green', hex: '#2a53ff' },
        { name: 'Deep Onyx', hex: '#1b1b1d' },
      ],
      sizes: [41, 42, 43, 44, 45],
      specs: [
        'Vibrant green synthetic knit',
        'Streamlined aerodynamic frame',
        'Soft impact absorbing heel sole',
      ],
    },
    {
      id: 'classic-heritage',
      name: 'Classic Heritage',
      category: 'Casual',
      price: 210.0,
      rating: 4.8,
      reviewsCount: 95,
      description:
        'Elegant high-top casual sneaker. Constructed with premium off-white leather textures and luxurious golden hardware highlights, evoking timeless street aesthetics.',
      image:
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC3UXEmAn4XDYcLjnxOyMft11R6GYSjg-0Zxw7vioADT_XsuaMWriftsw_04p5ryxC8fHff6I75hfxXJvQXsEHoupIx63amwx7zlv9wWfHqCX-zjfondiI97-dkpWjVMtNsRP-RjJObs2GiuVD0kCiHzoKp04f2DSqFsawscnuxPcVdYKeLmoskN5p7BBaV3Y0ZrawUzbE9iqJDluq2FHdGGpsZH0_ga5s0sGUGLBEhfugC4ErgwWi5Ola47iGviBA7HajbxxuSIHc',
      images: [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuC3UXEmAn4XDYcLjnxOyMft11R6GYSjg-0Zxw7vioADT_XsuaMWriftsw_04p5ryxC8fHff6I75hfxXJvQXsEHoupIx63amwx7zlv9wWfHqCX-zjfondiI97-dkpWjVMtNsRP-RjJObs2GiuVD0kCiHzoKp04f2DSqFsawscnuxPcVdYKeLmoskN5p7BBaV3Y0ZrawUzbE9iqJDluq2FHdGGpsZH0_ga5s0sGUGLBEhfugC4ErgwWi5Ola47iGviBA7HajbxxuSIHc',
      ],
      colors: [
        { name: 'Off-White Leather', hex: '#f6f3f5' },
        { name: 'Gold Trim', hex: '#dee1ff' },
      ],
      sizes: [40, 41, 42, 43, 44, 45],
      specs: [
        'Premium off-white full grain leather',
        'Gold metal hardware accents',
        'Comfort wrap inner mesh',
      ],
    },
  ]);

  constructor() {
    this.http.get<Product[]>('/api/products').subscribe({
      next: (products) => {
        if (products.length) this.products.set(products);
        this.databaseConnected.set(true);
        this.isLoaded.set(true);
      },
      error: (error) => {
        console.error('Database product API is unavailable; showing demo catalog.', error);
        this.isLoaded.set(true);
      },
    });
  }

  getProducts() {
    return this.products;
  }

  getProductById(id: string): Product | undefined {
    return this.products().find((p) => p.id === id);
  }
}
