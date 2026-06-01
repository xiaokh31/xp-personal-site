import { profile } from '../data/profile';

export function ProfileApp() {
  return (
    <section className="profileApp" aria-label="个人档案">
      <div className="profileHero">
        <div className="profileAvatar" aria-hidden="true">
          <span>{profile.handle.slice(0, 2).toUpperCase()}</span>
        </div>
        <div className="profileHeadline">
          <span className="profileStatus">{profile.status}</span>
          <h2>{profile.handle}</h2>
          <p>{profile.title}</p>
          <small>{profile.location}</small>
        </div>
      </div>

      <div className="profileConsole">
        <span>C:\Documents and Settings\StoneGame&gt; type profile.txt</span>
        <p>{profile.motto}</p>
      </div>

      <div className="profileGrid">
        <section className="profileCard profileCard-wide">
          <h3>站点说明</h3>
          <p>{profile.summary}</p>
          <div className="skillCloud">
            {profile.skills.map((skill) => (
              <span key={skill}>{skill}</span>
            ))}
          </div>
        </section>

        <section className="profileCard">
          <h3>系统指标</h3>
          <dl className="profileStats">
            {profile.stats.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="profileCard">
          <h3>亮点</h3>
          <ul className="profileList">
            {profile.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section className="profileCard">
          <h3>时间线</h3>
          <ol className="profileTimeline">
            {profile.timeline.map((item) => (
              <li key={`${item.year}-${item.text}`}>
                <strong>{item.year}</strong>
                <span>{item.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="profileCard">
          <h3>联系</h3>
          <div className="profileLinks">
            {profile.links.map((link) => (
              <a key={link.label} href={link.value} target="_blank" rel="noreferrer">
                <strong>{link.label}</strong>
                <span>{link.value.replace(/^https?:\/\//, '')}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
