import { View, Text, ScrollView, Pressable, Alert, Platform, Image } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { PurchasesAPI } from '@/lib/api';
import { useAuthContext } from '@/context/AuthContext';
import { colors, spacing } from '@/ui/theme';
import { Card, CardHeader } from '@/ui/Card';
import { Button } from '@/ui/Button';
import QRCode from 'react-native-qrcode-svg';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { showSuccess, showError } from '@/ui/Toast';
import { useState, useRef, useEffect } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

import { rw } from '@/ui/responsive';

export default function TicketDetail() {
  const params = useLocalSearchParams();
  const ticketId = params.id as string;
  const { user } = useAuthContext();
  const [downloading, setDownloading] = useState(false);
  const qrRef = useRef<any>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const { data: purchases, isLoading } = useQuery({
    queryKey: ['my-purchases'],
    queryFn: PurchasesAPI.my,
    enabled: !!user,
  });

  // Debug: Log the data
  console.log('Ticket ID:', ticketId);
  console.log('Purchases:', purchases);

  // Find the purchase and ticket item
  const ticketData = purchases?.reduce((found: any, purchase: any) => {
    if (found) return found;

    // Check if ticketId contains purchase ID and index (format: purchaseId-index)
    if (ticketId.includes('-')) {
      const [purchaseId, indexStr] = ticketId.split('-');
      if (purchase._id === purchaseId || String(purchase._id) === purchaseId) {
        const index = parseInt(indexStr);
        const item = purchase.items?.[index];
        if (item) {
          console.log('Found item by purchase ID and index:', item);
          return {
            purchase,
            item,
            event: item.ticket?.event,
            ticket: item.ticket,
          };
        }
      }
    }

    // Try multiple ways to match the ticket
    const item = purchase.items?.find((i: any) => {
      const matches =
        i._id === ticketId ||
        i.ticket?._id === ticketId ||
        String(i._id) === ticketId ||
        String(i.ticket?._id) === ticketId;

      if (matches) {
        console.log('Found matching item:', i);
      }
      return matches;
    });

    if (item) {
      return {
        purchase,
        item,
        event: item.ticket?.event,
        ticket: item.ticket,
      };
    }
    return null;
  }, null);

  const entryId = ticketData ? (ticketData.item?._id || ticketData.purchase?._id || ticketId) : '';
  const qrData = entryId || ticketId || '';



  const base64ToUint8Array = (base64: string) => {
    const binaryString = typeof atob === 'function' ? atob(base64) : Buffer.from(base64, 'base64').toString('binary');
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  };

  const base64Encoding: any = (FileSystem as any)?.EncodingType?.Base64 ?? 'base64';

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.text, fontSize: 16 }}>Loading ticket details...</Text>
      </View>
    );
  }

  if (!ticketData) {
    console.log('Ticket not found. Available purchases:', purchases);
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing(2), justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700', marginBottom: spacing(1) }}>
          Ticket Not Found
        </Text>
        <Text style={{ color: colors.textMuted, marginBottom: spacing(2), textAlign: 'center' }}>
          Unable to find this ticket. It may have been deleted.
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: 12, marginBottom: spacing(2) }}>
          Ticket ID: {ticketId}
        </Text>
      </View>
    );
  }

  const { purchase, item, event, ticket } = ticketData;
  const ticketPrice = (ticket?.price || 0) * (item.quantity || 1);
  const serviceFee = 10;
  const totalPaid = ticketPrice + serviceFee;

  // Download ticket function
  const downloadTicket = async () => {
    const fsAny = FileSystem as any;
    const ticketContent = `
═══════════════════════════════════════
         EVENT TICKET
═══════════════════════════════════════

Event: ${event?.title || 'Event'}
Date: ${event?.startDate ? new Date(event.startDate).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) : 'TBA'}

Venue: ${event?.venue || 'TBA'}
Location: ${typeof event?.location === 'string' ? event.location : event?.location?.address || 'TBA'}

───────────────────────────────────────
TICKET DETAILS
───────────────────────────────────────

Ticket Type: ${ticket?.name || 'Standard'}
Quantity: ${item.quantity || 1}
Price: ₹${ticketPrice.toFixed(2)}

───────────────────────────────────────
PAYMENT SUMMARY
───────────────────────────────────────

Ticket Price: ₹${ticketPrice.toFixed(2)}
Service Fee: ₹${serviceFee.toFixed(2)}
Total Paid: ₹${totalPaid.toFixed(2)}

Payment Method: ${purchase.paymentMethod || 'UPI'}
Booking Date: ${new Date(purchase.createdAt).toLocaleDateString('en-IN')}

───────────────────────────────────────
BOOKING INFORMATION
───────────────────────────────────────

Booking ID: ${purchase._id}
Status: ${purchase.status || 'Confirmed'}

Name: ${user?.name || 'Guest'}
Email: ${user?.email || 'N/A'}

═══════════════════════════════════════
Show this ticket at the venue entrance
═══════════════════════════════════════
      `.trim();
    const sanitize = (s: string) => s.replace(/[^a-z0-9\-_. ]/gi, '').replace(/\s+/g, '-').toLowerCase();
    const baseName = `${event?.title || 'ticket'}-${entryId || ticketId}`;
    const pdfFileName = `${sanitize(baseName)}.pdf`;
    const textFileName = `${sanitize(baseName)}.txt`;

    const saveAsTextTicket = async () => {
      try {
        const targetDir = fsAny.cacheDirectory ?? fsAny.documentDirectory ?? '';
        if (Platform.OS === 'web') {
          if (typeof document === 'undefined') {
            showError('Unable to download ticket in this environment.');
            return;
          }
          const blob = new Blob([ticketContent], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = textFileName;
          document.body.appendChild(anchor);
          anchor.click();
          document.body.removeChild(anchor);
          URL.revokeObjectURL(url);
          showSuccess('Ticket saved', 'Downloaded text copy of your ticket.');
        } else {
          const textFile = `${targetDir}${textFileName}`;
          await FileSystem.writeAsStringAsync(textFile, ticketContent, { encoding: fsAny.EncodingType?.UTF8 ?? 'utf8' });
          const canShare = await Sharing.isAvailableAsync();
          if (canShare) {
            await Sharing.shareAsync(textFile, { mimeType: 'text/plain', dialogTitle: 'Ticket Details' });
          } else {
            showSuccess('Ticket saved', `Text ticket stored at ${textFile}`);
          }
        }
      } catch (fallbackError) {
        console.error('Text ticket fallback error:', fallbackError);
        showError('Unable to save ticket. Please try again.');
      }
    };

    try {
      setDownloading(true);
      if (!entryId) {
        showError('Ticket information is still loading. Please try again in a moment.');
        return;
      }

      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([612, 792]);
      const { width, height } = page.getSize();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      let cursorY = height - 60;

      const drawText = (text: string, size = 12, options: { color?: any } = {}) => {
        // Sanitize text for PDF (WinAnsi encoding)
        const cleanedText = text
          .replace(/\u202f/g, ' ') // Replace narrow no-break space
          .replace(/₹/g, 'Rs. ')   // Replace Rupee symbol
          .replace(/[^\x20-\x7E]/g, ''); // Keep only printable ASCII to be safe

        page.drawText(cleanedText, {
          x: 50,
          y: cursorY,
          size,
          font,
          color: options.color || rgb(0.1, 0.1, 0.1),
        });
        cursorY -= size + 6;
      };

      drawText('GatherUp Ticket', 24, { color: rgb(0.22, 0.33, 0.75) });
      drawText(`Event: ${event?.title || 'Event'}`, 16);
      drawText(`Date: ${event?.startDate ? new Date(event.startDate).toLocaleString('en-IN') : 'TBA'}`);
      drawText(`Location: ${typeof event?.location === 'string' ? event.location : event?.location?.address || 'TBA'}`);
      cursorY -= 10;
      drawText('Ticket Details', 18, { color: rgb(0.22, 0.33, 0.75) });
      drawText(`Type: ${ticket?.name || 'Standard'}`);
      drawText(`Quantity: ${item.quantity || 1}`);
      drawText(`Price: ₹${ticketPrice.toFixed(2)}`);
      drawText(`Service Fee: ₹${serviceFee.toFixed(2)}`);
      drawText(`Total Paid: ₹${totalPaid.toFixed(2)}`);
      cursorY -= 10;
      drawText('Booking Information', 18, { color: rgb(0.22, 0.33, 0.75) });
      drawText(`Booking ID: ${purchase._id}`);
      drawText(`Status: ${purchase.status || 'Confirmed'}`);
      drawText(`Entry ID: ${entryId}`);
      drawText(`Name: ${user?.name || 'Guest'}`);
      drawText(`Email: ${user?.email || 'N/A'}`);

      let qrBase64 = '';
      try {
        if (qrRef.current && qrRef.current.toDataURL) {
          await new Promise<void>((resolve) => {
            qrRef.current.toDataURL((data: string) => {
              qrBase64 = data;
              resolve();
            });
          });
        }
      } catch (e) {
        console.error('Failed to generate QR base64 from ref', e);
      }

      if (qrBase64) {
        const qrImage = await pdfDoc.embedPng(qrBase64);
        const qrSize = 180;
        page.drawImage(qrImage, {
          x: width - qrSize - 60,
          y: height - qrSize - 100,
          width: qrSize,
          height: qrSize,
        });
      }

      const pdfBase64 = await pdfDoc.saveAsBase64({ dataUri: false });

      if (Platform.OS === 'web') {
        if (typeof document !== 'undefined') {
          const pdfBytes = base64ToUint8Array(pdfBase64);
          const blob = new Blob([pdfBytes], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = pdfFileName;
          document.body.appendChild(anchor);
          anchor.click();
          document.body.removeChild(anchor);
          URL.revokeObjectURL(url);
          showSuccess('Download Started', 'Ticket PDF downloaded to your device.');
        } else {
          showError('Download Failed', 'Document context unavailable for download.');
        }
        return;
      }

      const targetDir = fsAny.cacheDirectory ?? fsAny.documentDirectory ?? '';
      const pdfFile = `${targetDir}${pdfFileName}`;
      await FileSystem.writeAsStringAsync(pdfFile, pdfBase64, { encoding: base64Encoding });

      try {
        const canShare = await Sharing.isAvailableAsync();
        if (canShare) {
          await Sharing.shareAsync(pdfFile, {
            mimeType: 'application/pdf',
            dialogTitle: 'Download Ticket',
          });
        } else {
          showSuccess('Saved', `Ticket saved: ${pdfFile}`);
        }
      } catch (e) {
        console.error('Sharing error:', e);
        showError('Download Failed', `Unable to share file, but saved at ${pdfFile}`);
      }
    } catch (error) {
      console.error('Download error:', error);
      showError('PDF download failed, saving a text copy instead.');
      await saveAsTextTicket();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ padding: spacing(2), width: '100%', maxWidth: 1024, alignSelf: 'center' }}>
        {/* Header */}
        <View style={{ marginBottom: spacing(3) }}>
          <Text style={{ fontSize: 32, fontWeight: '800', color: colors.text, marginBottom: spacing(0.5) }}>
            Ticket Details
          </Text>
          <Text style={{ fontSize: 16, color: colors.textMuted }}>
            Booking ID: #{purchase._id.slice(-8)}
          </Text>
        </View>

        {/* Ticket Card */}
        <Card style={{ marginBottom: spacing(2) }}>
          <View style={{
            backgroundColor: colors.primary,
            marginHorizontal: -spacing(2),
            marginTop: -spacing(2),
            padding: spacing(3),
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
          }}>
            <Text style={{ fontSize: 24, fontWeight: '800', color: 'white', marginBottom: spacing(0.5) }}>
              {event?.title || 'Event'}
            </Text>
            <View style={{
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              paddingHorizontal: spacing(1.5),
              paddingVertical: spacing(0.5),
              borderRadius: 6,
              alignSelf: 'flex-start',
            }}>
              <Text style={{ color: 'white', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' }}>
                {ticket?.name || 'Ticket'}
              </Text>
            </View>
          </View>

          <View style={{ padding: spacing(2), gap: spacing(2) }}>
            {/* Event Details */}
            <View>
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: spacing(1.5) }}>
                Event Information
              </Text>

              {/* Date & Time */}
              {event?.startDate && (
                <View style={{ flexDirection: 'row', marginBottom: spacing(1.5) }}>
                  <Text style={{ fontSize: 40, marginRight: spacing(1.5) }}>📅</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.25) }}>
                      Date & Time
                    </Text>
                    <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>
                      {new Date(event.startDate).toLocaleDateString('en-IN', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </Text>
                    <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>
                      {new Date(event.startDate).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </Text>
                  </View>
                </View>
              )}

              {/* Location */}
              {event?.location && (
                <View style={{ flexDirection: 'row', marginBottom: spacing(1.5) }}>
                  <Text style={{ fontSize: 40, marginRight: spacing(1.5) }}>📍</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.25) }}>
                      Location
                    </Text>
                    {event.venue && (
                      <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>
                        {event.venue}
                      </Text>
                    )}
                    <Text style={{ fontSize: 15, color: colors.text }}>
                      {typeof event.location === 'string' ? event.location : event.location.address || 'Location TBA'}
                    </Text>
                  </View>
                </View>
              )}

              {/* Category */}
              {event?.category && (
                <View style={{ flexDirection: 'row' }}>
                  <Text style={{ fontSize: 40, marginRight: spacing(1.5) }}>🎯</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.25) }}>
                      Category
                    </Text>
                    <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>
                      {event.category}
                    </Text>
                  </View>
                </View>
              )}
            </View>

            {/* Divider */}
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing(1) }} />

            {/* Ticket Details */}
            <View>
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: spacing(1.5) }}>
                Ticket Information
              </Text>

              <View style={{ flexDirection: 'row', marginBottom: spacing(1) }}>
                <Text style={{ fontSize: 40, marginRight: spacing(1.5) }}>🎫</Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14, color: colors.textMuted, marginBottom: spacing(0.25) }}>
                    Ticket Type
                  </Text>
                  <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>
                    {ticket?.name || 'Standard Ticket'}
                  </Text>
                  <Text style={{ fontSize: 14, color: colors.textMuted }}>
                    Quantity: {item.quantity || 1}
                  </Text>
                </View>
              </View>
            </View>

            {/* Divider */}
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing(1) }} />

            {/* Payment Details */}
            <View>
              <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: spacing(1.5) }}>
                Payment Summary
              </Text>

              <View style={{ gap: spacing(1) }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 15, color: colors.text }}>
                    {ticket?.name} × {item.quantity}
                  </Text>
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>
                    ₹{ticketPrice.toFixed(2)}
                  </Text>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 15, color: colors.text }}>Service Fee</Text>
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>
                    ₹{serviceFee.toFixed(2)}
                  </Text>
                </View>

                <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing(0.5) }} />

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing(1) }}>
                  <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>Total Paid</Text>
                  <Text style={{ fontSize: 20, fontWeight: '800', color: colors.primary }}>
                    ₹{totalPaid.toFixed(2)}
                  </Text>
                </View>

                <View style={{
                  backgroundColor: colors.surfaceAlt,
                  padding: spacing(1.5),
                  borderRadius: 8,
                  marginTop: spacing(1),
                }}>
                  <Text style={{ fontSize: 13, color: colors.textMuted, marginBottom: spacing(0.5) }}>
                    Payment Method
                  </Text>
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>
                    {purchase.paymentMethod || 'UPI'}
                  </Text>
                </View>

                <View style={{
                  backgroundColor: colors.surfaceAlt,
                  padding: spacing(1.5),
                  borderRadius: 8,
                }}>
                  <Text style={{ fontSize: 13, color: colors.textMuted, marginBottom: spacing(0.5) }}>
                    Booking Date
                  </Text>
                  <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>
                    {new Date(purchase.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>
              </View>
            </View>

            {/* Status Badge */}
            <View style={{
              backgroundColor: purchase.status === 'completed' ? colors.success : colors.primary,
              padding: spacing(1.5),
              borderRadius: 8,
              alignItems: 'center',
              marginTop: spacing(1),
            }}>
              <Text style={{ color: 'white', fontSize: 16, fontWeight: '700', textTransform: 'uppercase' }}>
                {purchase.status || 'Confirmed'}
              </Text>
            </View>
          </View>
        </Card>

        {/* QR Code */}
        <Card>
          <CardHeader title="Entry Pass" subtitle="Show this at the venue" />
          <View style={{
            alignItems: 'center',
            padding: spacing(3),
            backgroundColor: colors.surfaceAlt,
            borderRadius: 12,
          }}>
            <View style={{
              padding: spacing(2),
              backgroundColor: 'white',
              borderRadius: 12,
            }}>
              {Platform.OS === 'web' && qrDataUrl ? (
                <Image
                  source={{ uri: qrDataUrl }}
                  style={{ width: 200, height: 200 }}
                  resizeMode="contain"
                />
              ) : (
                <QRCode
                  value={qrData}
                  size={200}
                  color="#000000"
                  backgroundColor="#ffffff"
                  getRef={(ref) => (qrRef.current = ref)}
                />
              )}
            </View>
            <View style={{ marginTop: spacing(2), alignItems: 'center', gap: spacing(0.5) }}>
              <Text style={{ fontSize: 13, color: colors.textMuted, textTransform: 'uppercase' }}>Entry ID</Text>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>
                {entryId}
              </Text>
              <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: 'center' }}>
                Show the QR or quote this ID at the venue entrance
              </Text>
            </View>
          </View>
        </Card>

        {/* Actions */}
        <View style={{ gap: spacing(1.5), marginTop: spacing(2) }}>
          <Button
            title="View Event Details"
            variant="primary"
            onPress={() => event?._id && router.push(`/event/${event._id}`)}
          />
          <Button
            title={downloading ? "Downloading..." : "Download Ticket"}
            variant="outline"
            onPress={downloadTicket}
            disabled={downloading}
          />
        </View>
      </View>
    </ScrollView>
  );
}
