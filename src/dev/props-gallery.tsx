import { mountGallery, Row, Section, Specimen } from './GalleryShell';
import { GaugeDial } from '../art/props/GaugeDial';
import { PlatenPress } from '../art/props/PlatenPress';
import { HeroTree, PineSilhouette, PottedTree, WaxSeal, Postmark, PostageStamp, RubberStamp, Gear, BrassScrew, Thumbtack, SewingPin, MaskingTape, HazardBand, Manicule, Telephone, BankersLamp, MagnifyingGlass, FountainPen, KeyRing, Lever, Candle, Envelope, PillarBox, GingerbreadTin, GingerbreadCookie, StripedSock, Medal, Bauble, Garland, PrintersDevice } from '../art/props';
import { CoalImpostor, FakeBonusPresent, GiftTag, Present, PRESENT_PAIRS } from '../art/props/Present';

mountGallery(
  'Props',
  <>
    <Section title="Presents">
      <Row>
        {PRESENT_PAIRS.map((pr, i) => (
          <Specimen key={pr} label={pr} ground="ivory">
            <Present pair={pr} wrap={(['plain', 'tartan', 'holly', 'stripes'] as const)[i % 4]} shape={(['cube', 'tall', 'flat', 'hatbox'] as const)[i % 4]} size={150} />
          </Specimen>
        ))}
      </Row>
      <Row>
        <Specimen label="lid lifted" ground="ivory"><Present lid="lifted" ribbon="none" size={150} /></Specimen>
        <Specimen label="lid off" ground="ivory"><Present lid="off" ribbon="none" pair="forest-snow" size={150} /></Specimen>
        <Specimen label="ribbon loose" ground="ivory"><Present ribbon="loose" pair="burgundy-gold" size={150} /></Specimen>
        <Specimen label="tape strips" ground="ivory"><Present pair="forest-snow" tapeStrips={3} size={150} /></Specimen>
        <Specimen label="gold twine" ground="ivory"><Present pair="burgundy-gold" twine wrap="holly" size={150} /></Specimen>
        <Specimen label="hatbox lifted" ground="ivory"><Present shape="hatbox" lid="lifted" ribbon="none" pair="snow-red" wrap="stripes" size={150} /></Specimen>
        <Specimen label="with tag" ground="ivory"><Present tag="To: You" size={150} /></Specimen>
        <Specimen label="28 px follower" ground="ivory"><Present size={28} /></Specimen>
        <Specimen label="48 px" ground="night"><Present size={48} pair="forest-snow" /></Specimen>
      </Row>
      <Row>
        <Specimen label="coal impostor" ground="night"><CoalImpostor size={130} /></Specimen>
        <Specimen label="coal impostor" ground="ivory"><CoalImpostor size={130} pair="forest-snow" wrap="tartan" seed="b" /></Specimen>
        <Specimen label="fake bonus" ground="night"><FakeBonusPresent size={130} /></Specimen>
        <Specimen label="fake bonus unfolded" ground="ivory"><FakeBonusPresent state="unfolded" size={180} /></Specimen>
        <Specimen label="gift tag" ground="ivory"><GiftTag text="To: You" size={140} /></Specimen>
        <Specimen label="gift tag" ground="walnut"><GiftTag text={'From:\nTinsel'} size={140} rotate={6} /></Specimen>
      </Row>
    </Section>
    <Section title="Platen press">
      <Row>
        {(['idle', 'running', 'jammed'] as const).map((s) => (
          <Specimen key={s} label={`press ${s}`} ground="ivory">
            <PlatenPress state={s} size={220} />
          </Specimen>
        ))}
        <Specimen label="press jammed 64" ground="snow">
          <PlatenPress state="jammed" size={64} />
        </Specimen>
      </Row>
    </Section>
    <Section title="Gauge dial">
      <Row>
        {[0, 15, 35, 50, 70, 90, 100].map((v) => (
          <Specimen key={v} label={`value ${v}`} ground="walnut">
            <GaugeDial value={v} size={112} />
          </Specimen>
        ))}
      </Row>
    </Section>
    <Section title="Gauge variants">
      <Row>
        <Specimen label="cracked" ground="walnut"><GaugeDial value={90} cracked size={112} /></Specimen>
        <Specimen label="frost" ground="walnut"><GaugeDial value={20} frost size={112} /></Specimen>
        <Specimen label="compact 56" ground="walnut"><GaugeDial value={70} compact size={56} /></Specimen>
        <Specimen label="104" ground="walnut"><GaugeDial value={104} size={112} /></Specimen>
      </Row>
    </Section>
    <Section title="Trees">
      <Row>
        <Specimen label="hero" ground="night"><HeroTree size={200} /></Specimen>
        <Specimen label="hero lights" ground="night"><HeroTree lights size={200} /></Specimen>
        <Specimen label="pine" ground="ivory"><PineSilhouette size={90} /></Specimen>
        <Specimen label="pine snow" ground="night"><PineSilhouette size={90} snow tone="night" /></Specimen>
        <Specimen label="potted" ground="ivory"><PottedTree size={160} /></Specimen>
      </Row>
    </Section>
    <Section title="Seals and stamps">
      <Row>
        <Specimen label="seal" ground="ivory"><WaxSeal size={80} /></Specimen>
        <Specimen label="cracked" ground="ivory"><WaxSeal size={80} cracked /></Specimen>
        <Specimen label="postmark" ground="ivory"><Postmark size={110} /></Specimen>
        {(['rudolph', 'santa', 'tree'] as const).map((q) => (<Specimen key={q} label={q} ground="ivory"><PostageStamp portrait={q} size={90} /></Specimen>))}
        <Specimen label="rubber stamp" ground="ivory"><RubberStamp text="APPROVED" /></Specimen>
        <Specimen label="hazard" ground="ivory"><div style={{ width: 160 }}><HazardBand compact>CAUTION</HazardBand></div></Specimen>
      </Row>
    </Section>
    <Section title="Hardware">
      <Row>
        <Specimen label="gear" ground="ivory"><Gear size={90} /></Specimen>
        <Specimen label="gear 12" ground="walnut"><Gear teeth={12} size={90} tone="iron" /></Specimen>
        <Specimen label="screw" ground="ivory"><BrassScrew size={40} /></Specimen>
        <Specimen label="tack" ground="ivory"><Thumbtack size={40} /></Specimen>
        <Specimen label="pin" ground="ivory"><SewingPin size={50} /></Specimen>
        <Specimen label="tape" ground="walnut"><MaskingTape size={90} /></Specimen>
        <Specimen label="manicule" ground="ivory"><Manicule /></Specimen>
        <Specimen label="manicule down" ground="ivory"><Manicule direction="down" size={50} /></Specimen>
        <Specimen label="telephone" ground="ivory"><Telephone size={90} /></Specimen>
        <Specimen label="off hook" ground="ivory"><Telephone offHook size={90} /></Specimen>
        <Specimen label="lamp" ground="night"><BankersLamp size={110} /></Specimen>
        <Specimen label="glass" ground="ivory"><MagnifyingGlass size={110} /></Specimen>
        <Specimen label="pen" ground="ivory"><FountainPen /></Specimen>
        <Specimen label="keyring" ground="ivory"><KeyRing tag="12" size={80} /></Specimen>
        <Specimen label="lever" ground="ivory"><Lever size={80} /></Specimen>
        <Specimen label="pulled" ground="ivory"><Lever pulled size={80} /></Specimen>
        <Specimen label="candle" ground="night"><Candle size={60} /></Specimen>
        <Specimen label="snuffed" ground="night"><Candle lit={false} size={60} /></Specimen>
      </Row>
    </Section>
    <Section title="Paper things">
      <Row>
        <Specimen label="envelope" ground="ivory"><Envelope /></Specimen>
        <Specimen label="airmail" ground="ivory"><Envelope airmail /></Specimen>
        <Specimen label="open" ground="ivory"><Envelope open sealed={false} /></Specimen>
        <Specimen label="pillar" ground="ivory"><PillarBox size={90} /></Specimen>
        <Specimen label="tin" ground="ivory"><GingerbreadTin size={160} /></Specimen>
        <Specimen label="cookie" ground="ivory"><GingerbreadCookie size={90} /></Specimen>
        <Specimen label="bitten" ground="ivory"><GingerbreadCookie bitten size={90} /></Specimen>
        <Specimen label="sock" ground="ivory"><StripedSock size={80} /></Specimen>
        <Specimen label="medal brass" ground="ivory"><Medal /></Specimen>
        <Specimen label="medal tin 48" ground="walnut"><Medal variant="tin" size={48} /></Specimen>
        <Specimen label="locked" ground="walnut"><Medal locked /></Specimen>
        {(['red', 'gold', 'forest', 'burgundy', 'ice'] as const).map((c) => (<Specimen key={c} label={c} ground="night"><Bauble colour={c} size={64} /></Specimen>))}
        <Specimen label="cracked" ground="night"><Bauble cracked size={64} /></Specimen>
        <Specimen label="shards" ground="night"><Bauble shards size={64} /></Specimen>
        <Specimen label="garland" ground="ivory"><Garland /></Specimen>
        <Specimen label="device" ground="ivory"><PrintersDevice /></Specimen>
        <Specimen label="device small" ground="ivory"><PrintersDevice variant="small" /></Specimen>
      </Row>
    </Section>
  </>,
);
