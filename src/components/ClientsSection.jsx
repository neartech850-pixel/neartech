import React from 'react';
import { School, Landmark, Building2, Star, MoreHorizontal, Sparkles } from 'lucide-react';
import { clients, testimonial } from '../data/companyData';

export default function ClientsSection() {
  const renderEmblem = (client) => {
    if (client.isMore) {
      return (
        <div className="client-emblem-circle is-more">
          <MoreHorizontal size={24} color="#0066FF" />
        </div>
      );
    }

    // Custom stylized school/university crests
    return (
      <div 
        className="client-emblem-circle"
        style={{ borderColor: client.color, backgroundColor: client.badgeColor }}
      >
        <svg viewBox="0 0 44 44" className="emblem-svg">
          <polygon 
            points="22,4 40,14 40,30 22,40 4,30 4,14" 
            fill="none" 
            stroke={client.color} 
            strokeWidth="2.5" 
          />
          {client.id === 1 && (
            // SMA N 1 Crest: Flame & Book
            <g fill={client.color}>
              <circle cx="22" cy="18" r="4" />
              <path d="M14 28 C18 24, 26 24, 30 28 L28 30 C25 27, 19 27, 16 30 Z" />
            </g>
          )}
          {client.id === 2 && (
            // Al-Azhar: Crescent & Minaret star
            <g fill={client.color}>
              <circle cx="22" cy="20" r="5" />
              <polygon points="22,10 24,15 29,15 25,18 27,23 22,20 17,23 19,18 15,15 20,15" fill={client.color} />
            </g>
          )}
          {client.id === 3 && (
            // TK Budi Luhur: Star & Shield
            <g fill={client.color}>
              <polygon points="22,12 25,18 32,19 27,24 28,31 22,27 16,31 17,24 12,19 19,18" />
            </g>
          )}
          {client.id === 4 && (
            // Univ Merdeka: University Pillars
            <g fill={client.color}>
              <rect x="12" y="16" width="3" height="12" rx="1" />
              <rect x="20.5" y="14" width="3" height="14" rx="1" />
              <rect x="29" y="16" width="3" height="12" rx="1" />
              <polygon points="10,14 22,8 34,14" />
              <rect x="8" y="29" width="28" height="3" rx="1" />
            </g>
          )}
          {client.id === 5 && (
            // SMK Teknologi: Gear & lightning
            <g fill={client.color}>
              <circle cx="22" cy="22" r="7" fill="none" stroke={client.color} strokeWidth="2.5" strokeDasharray="3 2" />
              <polygon points="21,14 24,20 20,22 23,30 19,23 23,21" />
            </g>
          )}
        </svg>
      </div>
    );
  };

  return (
    <section className="section-container clients-section" id="klien">
      {/* Section Header with Blue Badge */}
      <div className="section-badge-header">
        <div className="badge-number">06</div>
        <h2 className="badge-title">KLIEN KAMI</h2>
      </div>

      {/* 6 Client Institution Seals */}
      <div className="clients-badges-row">
        {clients.map((client) => (
          <div key={client.id} className="client-badge-item">
            {renderEmblem(client)}
            <span className="client-badge-name">{client.name}</span>
          </div>
        ))}
      </div>

      {/* Testimonial Sub-Section */}
      <div className="testimonial-container">
        <h3 className="testimonial-heading">TESTIMONI KLIEN</h3>

        <div className="testimonial-card-bubble">
          <div className="quote-mark-icon">“</div>
          
          <div className="testimonial-main-body">
            <p className="testimonial-text">
              {testimonial.quote}
            </p>

            <div className="testimonial-author-row">
              <div className="author-meta-info">
                <h4 className="author-name">{testimonial.author}</h4>
                <p className="author-role">{testimonial.role}</p>
              </div>

              <div className="author-avatar-frame">
                <img 
                  src={testimonial.avatar} 
                  alt={testimonial.author} 
                  className="author-avatar-img"
                  onError={(e) => {
                    // Fallback to stylized initials if image fails
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
